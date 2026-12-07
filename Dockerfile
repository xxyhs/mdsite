FROM docker.m.daocloud.io/node:22.20.0-alpine as builder
WORKDIR /app
COPY frontend/ /app/
RUN npm install && npm run build

FROM docker.m.daocloud.io/python:3.15.2-alpine
WORKDIR /app
RUN mkdir -p /documents && mkdir -p /data
COPY --from=builder /app/dist /statics
COPY src/ /app/
COPY requirements.txt /app/
RUN pip install -i https://mirrors.aliyun.com/pypi/simple --no-cache-dir -r requirements.txt
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]