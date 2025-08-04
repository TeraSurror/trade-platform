import pandas as pd
import os
import glob

def get_all_files_in_directory(directory_path):
    """
    Retrieves a list of all files within a specified directory.

    Args:
        directory_path (str): The path to the directory.

    Returns:
        list: A list containing the names of all files in the directory.
    """
    file_list = []
    # Iterate through all entries in the directory
    for entry in os.listdir(directory_path):
        # Construct the full path to the entry
        full_path = os.path.join(directory_path, entry)
        # Check if the entry is a file
        if os.path.isfile(full_path):
            file_list.append(entry)
    
    print(file_list)
    return file_list

get_all_files_in_directory("simulation_historical_data")

'''
# Dictionary to store dataframes
dataframes = {}

# Read each file into a separate dataframe
for file_path in simulation_files:

    # Extract filename without path and extension for dataframe name
    file_name = os.path.splitext(os.path.basename(file_path))[0]

    # Modify file name to use only the first part before underscore
    file_name = file_name.split('_')[0]

    print(file_name)
    
    # Read file into dataframe
    dataframes[file_name] = pd.read_csv(file_path)

    print(dataframes.keys())
    

# Access individual dataframes using: dataframes['filename']
'''