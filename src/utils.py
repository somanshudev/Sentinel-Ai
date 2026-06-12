def save_results(results, filepath):

    # open file in write mode
    with open(filepath, "w", encoding="utf-8") as f:
        
        # loop through each result
        for r in results:
            
            # write conversation
            f.write("Conversation:\n")
            f.write(r["conversation"] + "\n\n")
            
            # write analysis
            f.write("Analysis:\n")
            f.write(r["analysis"] + "\n\n")
            
            # write action
            f.write("Action:\n")
            f.write(r["action"] + "\n")
            
            # separator line
            f.write("="*50 + "\n\n")