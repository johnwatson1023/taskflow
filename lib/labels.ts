const labelColors = [
  "bg-purple-50 text-purple-700",
  "bg-pink-50 text-pink-700",
  "bg-cyan-50 text-cyan-700",
  "bg-orange-50 text-orange-700",
  "bg-teal-50 text-teal-700",
  "bg-indigo-50 text-indigo-700"
];

export function getLabelColor(label: string): string {
  let hash = 0;

  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) | 0;
  }

  return labelColors[Math.abs(hash) % labelColors.length];
}