import sqlite3
import hashlib
from typing import Optional, Dict, Any, List
from contextlib import contextmanager

DATABASE_PATH = "trade_platform.db"

class DatabaseManager:
    def __init__(self):
        self.init_database()
    
    def init_database(self):
        """Initialize the database with users and portfolio tables"""
        with sqlite3.connect(DATABASE_PATH) as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT UNIQUE NOT NULL,
                    full_name TEXT NOT NULL,
                    hashed_password TEXT NOT NULL,
                    is_active BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS portfolio_holdings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    symbol TEXT NOT NULL,
                    quantity INTEGER NOT NULL DEFAULT 0,
                    average_price REAL NOT NULL DEFAULT 0.0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id),
                    UNIQUE(user_id, symbol)
                )
            """)
            
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS transactions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    symbol TEXT NOT NULL,
                    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('buy', 'sell')),
                    quantity INTEGER NOT NULL,
                    price REAL NOT NULL,
                    total_amount REAL NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            """)
            
            conn.commit()
    
    @contextmanager
    def get_db_connection(self):
        """Context manager for database connections"""
        conn = sqlite3.connect(DATABASE_PATH)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
        finally:
            conn.close()
    
    def create_user(self, email: str, full_name: str, hashed_password: str) -> Optional[Dict[str, Any]]:
        """Create a new user"""
        try:
            with self.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "INSERT INTO users (email, full_name, hashed_password) VALUES (?, ?, ?)",
                    (email, full_name, hashed_password)
                )
                conn.commit()
                user_id = cursor.lastrowid
                return self.get_user_by_id(user_id)
        except sqlite3.IntegrityError:
            return None
    
    def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """Get user by email"""
        with self.get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
            row = cursor.fetchone()
            if row:
                return dict(row)
            return None
    
    def get_user_by_id(self, user_id: int) -> Optional[Dict[str, Any]]:
        """Get user by ID"""
        with self.get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            row = cursor.fetchone()
            if row:
                return dict(row)
            return None

    def create_transaction(self, user_id: int, symbol: str, transaction_type: str, 
                          quantity: int, price: float) -> Optional[Dict[str, Any]]:
        """Create a new transaction record"""
        total_amount = quantity * price
        try:
            with self.get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("""
                    INSERT INTO transactions (user_id, symbol, transaction_type, quantity, price, total_amount)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (user_id, symbol, transaction_type, quantity, price, total_amount))
                conn.commit()
                transaction_id = cursor.lastrowid
                return self.get_transaction_by_id(transaction_id)
        except Exception as e:
            print(f"Error creating transaction: {e}")
            return None

    def get_transaction_by_id(self, transaction_id: int) -> Optional[Dict[str, Any]]:
        """Get transaction by ID"""
        with self.get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM transactions WHERE id = ?", (transaction_id,))
            row = cursor.fetchone()
            if row:
                return dict(row)
            return None

    def update_portfolio_holding(self, user_id: int, symbol: str, quantity_change: int, 
                                price: float, transaction_type: str) -> bool:
        """Update portfolio holding after a transaction"""
        try:
            with self.get_db_connection() as conn:
                cursor = conn.cursor()
                
                # Get current holding
                cursor.execute("""
                    SELECT quantity, average_price FROM portfolio_holdings 
                    WHERE user_id = ? AND symbol = ?
                """, (user_id, symbol))
                current_holding = cursor.fetchone()
                
                if current_holding:
                    current_qty, current_avg_price = current_holding
                    
                    if transaction_type == 'buy':
                        new_qty = current_qty + quantity_change
                        # Calculate new average price
                        total_cost = (current_qty * current_avg_price) + (quantity_change * price)
                        new_avg_price = total_cost / new_qty if new_qty > 0 else 0
                    else:  # sell
                        new_qty = current_qty - quantity_change
                        new_avg_price = current_avg_price  # Keep same average price
                    
                    if new_qty <= 0:
                        # Remove holding if quantity is 0 or negative
                        cursor.execute("""
                            DELETE FROM portfolio_holdings WHERE user_id = ? AND symbol = ?
                        """, (user_id, symbol))
                    else:
                        # Update existing holding
                        cursor.execute("""
                            UPDATE portfolio_holdings 
                            SET quantity = ?, average_price = ?, updated_at = CURRENT_TIMESTAMP
                            WHERE user_id = ? AND symbol = ?
                        """, (new_qty, new_avg_price, user_id, symbol))
                else:
                    # Create new holding (only for buy transactions)
                    if transaction_type == 'buy':
                        cursor.execute("""
                            INSERT INTO portfolio_holdings (user_id, symbol, quantity, average_price)
                            VALUES (?, ?, ?, ?)
                        """, (user_id, symbol, quantity_change, price))
                
                conn.commit()
                return True
        except Exception as e:
            print(f"Error updating portfolio holding: {e}")
            return False

    def get_user_portfolio(self, user_id: int) -> List[Dict[str, Any]]:
        """Get all portfolio holdings for a user"""
        with self.get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM portfolio_holdings WHERE user_id = ? ORDER BY symbol
            """, (user_id,))
            rows = cursor.fetchall()
            return [dict(row) for row in rows]

    def get_user_transactions(self, user_id: int, limit: int = 50) -> List[Dict[str, Any]]:
        """Get transaction history for a user"""
        with self.get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM transactions WHERE user_id = ? 
                ORDER BY created_at DESC LIMIT ?
            """, (user_id, limit))
            rows = cursor.fetchall()
            return [dict(row) for row in rows]

# Global database manager instance
db_manager = DatabaseManager()