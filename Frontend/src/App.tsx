function Button({ color = "bg-red-500" }) {
  return (
    <button className={`${color} w-100 rounded px-4 py-2 font-bold text-white`}>
      Button
    </button>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col gap-2 bg-gray-100">
      <Button />
      <Button color="bg-blue-500" />
      <Button color="bg-green-500" />
    </div>
  );
}