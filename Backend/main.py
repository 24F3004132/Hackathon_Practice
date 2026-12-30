from fastapi import FastAPI

app = FastAPI()



@app.get("/")
def read_root():
    return {"Prakashraj": "Space"}
    
    
    
@app.post("/product") 
def create_product(product: dict):
     print(product)
     return {"message": "Product created successfully"}