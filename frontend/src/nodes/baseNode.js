import { useState, useEffect, useRef } from "react";
import { Handle, Position } from "reactflow";
import { HandlePopUp } from "./HandlePopUp";
import { useStore } from "../store";
import { shallow } from "zustand/shallow";

export const BaseNode = ({
  id,
  label,
  fields = [],
  handles = [],
  autoResize = true,
  detectVariables = true,
}) => {
  const [values, setValues] = useState(
    fields.reduce((acc, field) => {
      acc[field.name] = field.defaultValue ?? "";
      return acc;
    }, {})
  );

  const [popupField, setPopupField] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [userVariables, setUserVariables] = useState([]);
  const [detectedVariables, setDetectedVariables] = useState([]);

  const {
    getNodeVariableValues,
    setNodeVariableValues,
    updateNodeVariableValue,
    removeNodeVariableValue,
  } = useStore(
    (state) => ({
      getNodeVariableValues: state.getNodeVariableValues,
      setNodeVariableValues: state.setNodeVariableValues,
      updateNodeVariableValue: state.updateNodeVariableValue,
      removeNodeVariableValue: state.removeNodeVariableValue,
    }),
    shallow
  );

  const variableValues = getNodeVariableValues(id);

  const textareaRefs = useRef({});

  useEffect(() => {
    if (!showPopup) {
      setDetectedVariables([]);
      setPopupField(null);
    }
  }, [showPopup]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showPopup &&
        !event.target.closest(".popup-wrapper") &&
        !event.target.closest(".input-node-field")
      ) {
        setShowPopup(false);
        setDetectedVariables([]);
        setPopupField(null);
      }
    };

    if (showPopup) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showPopup]);

  const handleChange = (name, value, event) => {
    const oldValue = values[name];
    setValues((prev) => ({ ...prev, [name]: value }));

    const variableMatches = value.match(/\{\{[a-zA-Z_$][a-zA-Z0-9_$]*\}\}/g);

    if (variableMatches && variableMatches.length > 0) {
      const variables = variableMatches.map((match) =>
        match.replace(/[{}]/g, "").trim()
      );
      setPopupField(name);
      setShowPopup(true);
      setDetectedVariables(variables);

      const existingVars = {};
      variables.forEach((variable) => {
        if (variableValues[variable]) {
          existingVars[variable] = variableValues[variable];
        }
      });

      if (Object.keys(existingVars).length > 0) {
        setNodeVariableValues(id, { ...variableValues, ...existingVars });
      }
      return;
    }

    const oldVariableMatches = oldValue.match(
      /\{\{[a-zA-Z_$][a-zA-Z0-9_$]*\}\}/g
    );
    if (oldVariableMatches) {
      const oldVariables = oldVariableMatches.map((match) =>
        match.replace(/[{}]/g, "").trim()
      );
      const newVariables = variableMatches
        ? variableMatches.map((match) => match.replace(/[{}]/g, "").trim())
        : [];

      const removedVariables = oldVariables.filter(
        (v) => !newVariables.includes(v)
      );
      if (removedVariables.length > 0) {
        removedVariables.forEach((variable) => {
          removeNodeVariableValue(id, variable);
        });
      }
    }

    setShowPopup(false);
    setDetectedVariables([]);
  };

  const handleTextClick = (name) => {
    const currentValue = values[name];
    const variableMatches = currentValue.match(
      /\{\{[a-zA-Z_$][a-zA-Z0-9_$]*\}\}/g
    );

    if (variableMatches && variableMatches.length > 0) {
      const variables = variableMatches.map((match) =>
        match.replace(/[{}]/g, "").trim()
      );
      setPopupField(name);
      setShowPopup(true);
      setDetectedVariables(variables);

      const existingVars = {};
      variables.forEach((variable) => {
        if (variableValues[variable]) {
          existingVars[variable] = variableValues[variable];
        }
      });

      if (Object.keys(existingVars).length > 0) {
        setNodeVariableValues(id, { ...variableValues, ...existingVars });
      }
    }
  };

  useEffect(() => {
    if (autoResize) {
      fields.forEach((field) => {
        if (field.type === "text" && textareaRefs.current[field.name]) {
          const ta = textareaRefs.current[field.name];
          ta.style.height = "auto";
          ta.style.height = ta.scrollHeight + "px";
        }
      });
    }
  }, [values, fields, autoResize]);

  const getAllVariables = () => {
    const allVars = new Set();

    fields.forEach((field) => {
      if (field.type === "text") {
        const fieldValue = values[field.name] || "";
        const variableMatches = fieldValue.match(
          /\{\{[a-zA-Z_$][a-zA-Z0-9_$]*\}\}/g
        );
        if (variableMatches) {
          variableMatches.forEach((match) => {
            allVars.add(match.replace(/[{}]/g, "").trim());
          });
        }
      }
    });

    return Array.from(allVars);
  };

  const allVariables = getAllVariables();

  const renderField = (field) => {
    const commonProps = {
      id: `${id}-${field.name}`,
      name: field.name,
      value: values[field.name],
      onChange: (e) => handleChange(field.name, e.target.value, e),
      className: field.className,
    };

    switch (field.type) {
      case "text":
        const hasVariables = (values[field.name] || "").match(
          /\{\{[a-zA-Z_$][a-zA-Z0-9_$]*\}\}/g
        );
        const hasSavedValues =
          hasVariables &&
          hasVariables.some((match) => {
            const varName = match.replace(/[{}]/g, "").trim();
            return variableValues[varName] && variableValues[varName].trim();
          });

        return (
          <div className="input-node-field" style={{ position: "relative" }}>
            <textarea
              ref={(el) => (textareaRefs.current[field.name] = el)}
              {...commonProps}
              onClick={() => handleTextClick(field.name)}
              className={`${hasVariables ? "has-variables" : ""} ${
                hasSavedValues ? "has-saved-variables" : ""
              }`}
              style={{ cursor: hasVariables ? "pointer" : "text" }}
            />
            {showPopup && popupField === field.name && (
              <div
                className="popup-wrapper"
                style={{
                  position: "absolute",
                  top: "0",
                  left: "-200px",
                  transform: "translate(-100%, -50%)",
                  background: "#ffffff",
                  border: "2px solid #3b82f6",
                  borderRadius: "12px",
                  padding: "14px",
                  boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12)",
                  zIndex: 1000,
                }}
              >
                <HandlePopUp
                  id={popupField}
                  detectedVariables={detectedVariables}
                  existingValues={variableValues}
                  onSelectVariable={(newVariableValues) => {
                    const updatedValues = {
                      ...variableValues,
                      ...newVariableValues,
                    };
                    setNodeVariableValues(id, updatedValues);

                    setTimeout(() => {
                      setShowPopup(false);
                      setDetectedVariables([]);
                      setPopupField(null);
                    }, 0);
                  }}
                  onCancel={() => {
                    setShowPopup(false);
                    setDetectedVariables([]);
                    setPopupField(null);
                  }}
                />
              </div>
            )}
          </div>
        );

      case "select":
        return (
          <select {...commonProps}>
            {field.options?.map((opt, idx) => (
              <option key={idx} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );

      case "number":
        return <input type="number" {...commonProps} />;

      case "boolean":
        return (
          <input
            type="checkbox"
            checked={!!values[field.name]}
            onChange={(e) => handleChange(field.name, e.target.checked, e)}
          />
        );

      case "file":
        return (
          <input
            type="file"
            onChange={(e) => handleChange(field.name, e.target.files[0], e)}
          />
        );

      default:
        return (
          <input
            type="text"
            placeholder={`Unsupported field: ${field.type}`}
            {...commonProps}
          />
        );
    }
  };

  return (
    <div className="base-node" style={{ position: "relative", padding: 10 }}>
      {allVariables.map((variable, index) => (
        <Handle
          key={variable}
          type="target"
          position={Position.Left}
          id={`${id}-${variable}`}
          style={{
            top: 30 + index * 20,
            background: "blue",
            width: 10,
            height: 10,
          }}
        />
      ))}

      <div className="base-node-label">{label}</div>

      <div className="base-node-fields">
        {fields.map((field, i) => (
          <label key={i} className="input-node-field">
            {field.label}: {renderField(field)}
          </label>
        ))}
      </div>

      {handles.map((h, i) => {
        const validPositions = ["Left", "Right", "Top", "Bottom"];
        let posKey = h.position;
        if (!validPositions.includes(posKey)) {
          posKey = "Right";
        }

        return (
          <Handle
            key={i}
            type={h.type}
            position={Position[posKey]}
            id={`${id}-${h.id}`}
            style={h.style || {}}
          />
        );
      })}
    </div>
  );
};
