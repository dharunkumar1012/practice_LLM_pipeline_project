
import { createWithEqualityFn } from "zustand/traditional";
import { shallow } from "zustand/shallow";
import {
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    MarkerType,
  } from 'reactflow';

export const useStore = createWithEqualityFn((set, get) => ({
    nodes: [],
    edges: [],
    
    variableValues: {}, 
    getNodeID: (type) => {
        const newIDs = {...get().nodeIDs};
        if (newIDs[type] === undefined) {
            newIDs[type] = 0;
        }
        newIDs[type] += 1;
        set({nodeIDs: newIDs});
        return `${type}-${newIDs[type]}`;
    },
    addNode: (node) => {
        set({
            nodes: [...get().nodes, node]
        });
    },
    onNodesChange: (changes) => {
      set({
        nodes: applyNodeChanges(changes, get().nodes),
      });
    },
    onEdgesChange: (changes) => {
      set({
        edges: applyEdgeChanges(changes, get().edges),
      });
    },
    onConnect: (connection) => {
      set({
        edges: addEdge({...connection, type: 'smoothstep', animated: true, markerEnd: {type: MarkerType.Arrow, height: '20px', width: '20px'}}, get().edges),
      });
    },
    updateNodeField: (nodeId, fieldName, fieldValue) => {
      set({
        nodes: get().nodes.map((node) => {
          if (node.id === nodeId) {
            node.data = { ...node.data, [fieldName]: fieldValue };
          }
  
          return node;
        }),
      });
    },
    
    setNodeVariableValues: (nodeId, variableValues) => {
      set((state) => ({
        variableValues: {
          ...state.variableValues,
          [nodeId]: variableValues
        }
      }));
    },
    getNodeVariableValues: (nodeId) => {
      return get().variableValues[nodeId] || {};
    },
    updateNodeVariableValue: (nodeId, variableName, value) => {
      set((state) => ({
        variableValues: {
          ...state.variableValues,
          [nodeId]: {
            ...state.variableValues[nodeId],
            [variableName]: value
          }
        }
      }));
    },
    removeNodeVariableValue: (nodeId, variableName) => {
      set((state) => {
        const nodeValues = { ...state.variableValues[nodeId] };
        delete nodeValues[variableName];
        return {
          variableValues: {
            ...state.variableValues,
            [nodeId]: nodeValues
          }
        };
      });
    },
    removeNodeVariables: (nodeId) => {
      set((state) => {
        const newVariableValues = { ...state.variableValues };
        delete newVariableValues[nodeId];
        return { variableValues: newVariableValues };
      });
    },
    
    getAllVariableValues: () => {
      return get().variableValues;
    },
    
    logVariableValues: () => {
      console.log('Current variable values in store:', get().variableValues);
    },
  }));