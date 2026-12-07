import type { ReactNode } from "react";

/** A rubber key: a soft top light, a dark lip below it. */
const KEY =
  "flex items-center justify-center rounded-[6px] shadow-[0_1.5px_0_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.16)]";
const DIGIT_KEY = `${KEY} h-[17px] bg-[linear-gradient(180deg,#45474c,#34363a)] text-[10px] leading-none font-semibold text-[#dcdde0]`;

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

/** A function key in its colour, with its white or dark mark. */
function FunctionKey({ colour, rows = 1, children }: Readonly<{ colour: string; rows?: number; children: ReactNode }>) {
  return (
    <span className={KEY} style={{ background: colour, gridColumn: 4, gridRow: `span ${rows}` }}>
      {children}
    </span>
  );
}

/**
 * The terminal's keypad: three columns of digits and, down the right, the red cancel, yellow correct and the
 * tall green confirm key.
 */
export function Keypad() {
  return (
    <div className="grid grid-cols-4 grid-rows-4 gap-x-[7px] gap-y-[5px] px-[5px]">
      {DIGITS.map((digit, index) => (
        <span key={digit} className={DIGIT_KEY} style={{ gridColumn: (index % 3) + 1, gridRow: Math.floor(index / 3) + 1 }}>
          {digit}
        </span>
      ))}
      <FunctionKey colour="linear-gradient(180deg,#e0534c,#c23a34)">
        <svg viewBox="0 0 10 10" className="size-[7px]" aria-hidden>
          <path d="M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </FunctionKey>
      <FunctionKey colour="linear-gradient(180deg,#f2c43a,#d9a91c)">
        <svg viewBox="0 0 12 10" className="h-[7px] w-[9px]" aria-hidden>
          <path d="M5 1.5 L1.5 5 L5 8.5 M1.8 5 H10.5" fill="none" stroke="#3d2f08" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </FunctionKey>
      <FunctionKey colour="linear-gradient(180deg,#3aae62,#24904c)" rows={2}>
        <span className="size-[8px] rounded-full border-[1.6px] border-white" />
      </FunctionKey>
    </div>
  );
}
