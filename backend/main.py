from fastapi import FastAPI, Form
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import json

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get('/')
def read_root():
    return {'Ping': 'Pong'}

def is_dag(nodes: List[Dict], edges: List[Dict]) -> bool:
    """
    Check if the graph is a Directed Acyclic Graph (DAG) using topological sort.
    """
    if not nodes or not edges:
        return True
    
    graph = {}
    in_degree = {}
    
    for node in nodes:
        node_id = node['id']
        graph[node_id] = []
        in_degree[node_id] = 0
    
    for edge in edges:
        source = edge['source']
        target = edge['target']
        if source in graph and target in graph:
            graph[source].append(target)
            in_degree[target] += 1
    
    queue = []
    for node_id, degree in in_degree.items():
        if degree == 0:
            queue.append(node_id)
    
    visited = 0
    
    while queue:
        current = queue.pop(0)
        visited += 1
        
        for neighbor in graph[current]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)
    
    return visited == len(nodes)

from pydantic import BaseModel

class PipelineRequest(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]

@app.post('/pipelines/parse')
async def parse_pipeline(pipeline: PipelineRequest):
    """
    Parse pipeline and return statistics.
    """
    try:
        num_nodes = len(pipeline.nodes)
        num_edges = len(pipeline.edges)
        is_dag_result = is_dag(pipeline.nodes, pipeline.edges)
        
        return {
            'num_nodes': num_nodes,
            'num_edges': num_edges,
            'is_dag': is_dag_result
        }
    except Exception as e:
        return {
            'error': str(e),
            'num_nodes': 0,
            'num_edges': 0,
            'is_dag': False
        }
