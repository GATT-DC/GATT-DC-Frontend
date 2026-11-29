import Image from "next/image";

// Foto de About Us que asoma de la carpeta cerrada (y de su tarjeta en
// celular). Al abrir la carpeta vuela a su lugar, debajo de la del Capitolio.
// Usa la misma proporcion (CAPITOL_ASPECT) para que la animacion no la deforme.
export default function AboutUsPhoto({
  sizes,
  className = "",
}: {
  sizes: string;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src="/images/landing/discover-gatt/about-us-group.jpg"
        alt="Four GATT DC members smiling together with drinks at a networking event"
        fill
        sizes={sizes}
        className="object-cover"
      />
    </div>
  );
}
