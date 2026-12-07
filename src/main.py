from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import os
from pathlib import Path
from index_manager import index_gen, tree_get, fts

app = FastAPI()

STATICS_DIR = Path("../statics").resolve()
BASE_DIR = Path("../documents").resolve()

app.mount(
    "/documents", StaticFiles(directory=str(BASE_DIR), html=True), name="documents"
)


@app.get("/api/directory/{subpath:path}", include_in_schema=False)
@app.get("/api/directory")
def directory(subpath: str = ""):
    target_dir = (BASE_DIR / subpath).resolve()
    try:
        target_dir.relative_to(BASE_DIR)
    except ValueError:
        raise HTTPException(
            status_code=403, detail="Directory is outside the documents directory"
        )

    print(f"target_dir: {target_dir}")
    items = sorted(os.listdir(target_dir), reverse=False)
    dir_tree = []
    for item in items:
        item_path = target_dir / item
        rel_path = item_path.relative_to(BASE_DIR).as_posix()
        if item_path.is_dir():
            dir_tree.append({"type": "dir", "name": item, "relPath": rel_path})
        elif item.lower().endswith(".md"):
            dir_tree.append({"type": "file", "name": item, "relPath": rel_path})
    return dir_tree


@app.get("/api/tree")
def dir_tree():
    return tree_get()


@app.get("/api/search", response_class=JSONResponse)
def search(keyword: str):
    if not keyword:
        return JSONResponse(content={"error": "Keyword is required."}, status_code=400)
    return fts(keyword)


@app.put("/api/tree/update", response_class=JSONResponse)
def refresh():
    try:
        index_gen()
        return JSONResponse(content={"success": True})
    except:
        return JSONResponse(content={"success": False})


app.mount("/", StaticFiles(directory=str(STATICS_DIR), html=True), name="statics")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False)
