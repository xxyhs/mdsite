const headers: Record<string, string> = {}

function buildQueryString(url: string, param: Object | undefined): string {
  let requestUrl = url;
  if (!url.includes('?') && param && Object.keys(param).length > 0) {
    let requestParam : Record<string, string> = {};
    for(const key in param) {
      requestParam[key] = Object.values(param)[Object.keys(param).indexOf(key)].toString();
    }
    const queryString = new URLSearchParams(requestParam).toString();
    requestUrl = `${url}?${queryString}`
  }
  return requestUrl
}

const Requester = {
  headerConfigure (key: string, value: string) {
    headers[key] = value
  },
  get<T>(url: string, param?: Object, options?: RequestInit): Promise<T> {
    let requestUrl = buildQueryString(url, param)
    const requestOptions: RequestInit = Object.assign({}, options || {}, {
      method: 'GET',
      headers: {...headers}
    })
    return fetch(requestUrl, requestOptions).then(response => response.json() as Promise<T>);
  },
  post<T>(url: string, data?: any, param?: Object, options?: RequestInit | null): Promise<T> {
    let requestUrl = buildQueryString(url, param)
    const requestOptions: RequestInit = Object.assign({}, options || {}, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(data)
    })
    return fetch(requestUrl, requestOptions).then(response => response.json() as Promise<T>);
  },
  put<T>(url: string, data?: any, param?: Object, options?: RequestInit | null): Promise<T> {
    let requestUrl = buildQueryString(url, param)
    const requestOptions: RequestInit = Object.assign({}, options || {}, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(data)
    })
    return fetch(requestUrl, requestOptions).then(response => response.json() as Promise<T>);
  },
  delete<T>(url: string, param?: Object, options?: RequestInit | null): Promise<T> {
    let requestUrl = buildQueryString(url, param)
    const requestOptions: RequestInit = Object.assign({}, options || {}, {
      method: 'DELETE',
      headers: {
        ...headers
      }
    })
    return fetch(requestUrl, requestOptions).then(response => response.json() as Promise<T>);
  }
}

export default Requester;