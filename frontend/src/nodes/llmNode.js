import { BaseNode } from "./baseNode";

export const LLMNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      label="LLM"
      fields={[]}
      handles={[
        {
          type: "target",
          position: "Left",
          id: "system",
          style: { top: "33%" },
        },
        {
          type: "target",
          position: "Left",
          id: "prompt",
          style: { top: "66%" },
        },
        { type: "source", position: "Right", id: "response" },
      ]}
    />
  );
};
