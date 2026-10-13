export function Headline({ text }: { text: string }) {
  return (
    <h1 className="flex flex-none flex-wrap justify-center gap-x-[.25em] px-[22px] pt-6 text-center text-[28px] leading-[1.1] font-extrabold tracking-[-.02em] text-balance">
      {text.split(' ').map((word, i) => (
        <span
          key={i}
          className="inline-block motion-safe:animate-word-slam"
          style={{ animationDelay: `${0.1 + i * 0.14}s` }}
        >
          {word}
        </span>
      ))}
    </h1>
  )
}
