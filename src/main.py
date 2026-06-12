from dotenv import load_dotenv
load_dotenv()  # load .env into environment variables

import pandas as pd   # library to read CSV
from agent import process_conversation   # import agent logic
from utils import save_results           # import save function
import os

file_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "calls.csv")
# path to your CSV file (absolute path from project root)

chunks = pd.read_csv(file_path, chunksize=2)
# read CSV in small parts (2 rows at a time)
# prevents memory crash for large files

all_results = []
# empty list to store all outputs

for chunk in chunks:
    conversations = chunk["conversation"].tolist()
    # ["text1", "text2"]
    for convo in conversations:
        result = process_conversation(convo)
        all_results.append(result)
output_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "output", "results.txt")
save_results(all_results, output_path)
print("✅ Done! Check output/results.txt")



