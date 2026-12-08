import React from "react";

const Iridescence = () => {
  return (
    <div className="absolute   inset-0 w-full h-full overflow-hidden bg-gradient-to-br from-blue-800 via-teal-500 via-indigo-600 to-rose-700">
      <div className="absolute w-[200%] h-[200%] top-[-50%] left-[-50%] rounded-full border border-white/10"></div>
      <div className="absolute w-[150%] h-[150%] top-[-25%] left-[-25%] rounded-full border border-white/10"></div>
    </div>
  );
};

export default Iridescence;
