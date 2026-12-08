/** Select options from a label map, in the map's key order. */
export function optionsFromLabels<K extends string>(labels: Record<K, string>) {
  return (Object.keys(labels) as K[]).map((value) => ({ value: value as string, label: labels[value] }));
}
