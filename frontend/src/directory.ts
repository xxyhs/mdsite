import Requester from "./requester";
interface TreeNode {
  type: "dir" | "file";
  name: string;
  relPath: string;
  children?: TreeNode[];
  open: boolean,
  current: boolean
}

let nodeTrees: TreeNode[]

export async function loadDirectories(dom: HTMLElement) {
  nodeTrees = await Requester.get<TreeNode[]>("/api/tree");
  renderTree(dom);
}

export function renderTree (dom: HTMLElement) {
  const ul = document.createElement("ul");
  ul.classList.add("tree-root");
  nodeTrees.forEach((node) => {
    const li = renderTreeNode(node);
    ul.appendChild(li);
  });
  dom.replaceChildren(ul);
}

function renderTreeNode(node: TreeNode): HTMLElement {
  const currentPath = location.pathname.substring(1);
  const li = document.createElement("li");
  if (currentPath.startsWith(node.relPath)) {
    li.classList.add('current')
    node.current = true
  } else {
    li.classList.remove('current')
    node.current = false
  }
  li.classList.add(node.type);
  if (node.type === "dir" && node.children) {
    li.innerHTML = `📁${node.name}`;
    const ul = document.createElement("ul");
    ul.classList.add("tree-children");
    li.addEventListener('click', (event) => {
      node.open = !node.open
      li.classList.toggle('open')
      event.stopPropagation()
    })
    li.appendChild(ul);
    node.children.forEach((childNode) => {
      const childLi = renderTreeNode(childNode);
      ul.appendChild(childLi);
    });
    if (node.open || node.current) {
      li.classList.add('open')
    }
  } else if (node.type === 'file') {
    li.innerHTML = `${node.name}`;
    li.onclick = (event) => {
      history.pushState({}, node.name, `/${node.relPath}`)
      event.stopPropagation()
    }
  }
  return li;
}


