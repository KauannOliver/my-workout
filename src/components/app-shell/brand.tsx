import Image from "next/image";

export function Brand() {
  return (
    <span className="brand">
      <Image src="/icons/k1-mark.webp" width={46} height={35} alt="" className="brand-mark" />
      <span>My Workout</span>
    </span>
  );
}
