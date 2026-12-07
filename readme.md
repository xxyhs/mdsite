## About
The Project was built for make a site from a folder with markdown files.
specify a folder, and `MDSITE` will read every `.md` file within it while preserving the original directory structure; you can then view your documentation on a webpage, styled much like it appears on GitHub.

## How To Ue
1.use with docker

build image with Dockerfile, run docker and specify your markdown files folder as documents. 

```
docker build . -t mdsite

docker run -d \
  -p 80:8000 \
  -v /documentspath:/documents \ # markdown files folder
  -v /doc_index_path:/data \ # cache files' index data in doc_index_path
  mdsite
```
2.run on localhost

build frontend and run with python
```
cd frontend
npm run build:local # frontend builted dist will save at statics

# run with uvicorn

cd src
python ./main.py

# or
uvicorn main:app --port 8000

```