/** Truncates `text` to `max` characters, appending an ellipsis when it is cut. */
const truncateString = (text: string, max = 50): string => {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
};

export default truncateString;
