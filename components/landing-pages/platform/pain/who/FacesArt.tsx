import { UserGroupIcon } from "@/components/icons";
import { FacelessAvatar } from "./faces/FacelessAvatar";

/** The avatars in the row: neutral fills a shade apart, so they read as different people with no face between them. */
const AVATARS = [
  { fill: "#e4e0d8", figure: "#c4bdb0" },
  { fill: "#dcdfe4", figure: "#bcc2cb" },
  { fill: "#e8e3db", figure: "#cbc2b5" },
  { fill: "#e0dde3", figure: "#c2bdc8" },
] as const;

const SIZE = 40;

/**
 * A stats card from the dashboard headed `label` whose figure is a question mark: the regulars in the row under
 * it have no photo, no initials and no name, and the chip that would count the rest says "+?".
 */
export function FacesArt({ label }: Readonly<{ label: string }>) {
  return (
    <div className="-rotate-2 lg:scale-[1.22]">
      <div className="w-[212px] rounded-[22px] bg-white p-5 pb-6 shadow-[0_2px_4px_rgba(25,18,16,0.05),0_18px_30px_-14px_rgba(25,18,16,0.32)] ring-1 ring-black/[0.06]">
        <p className="text-[11px] leading-4 font-semibold tracking-[0.12em] text-[#8a857a] uppercase">{label}</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="text-[52px] leading-none font-bold tracking-[-0.02em] text-[#2b2823]">?</p>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f3f1ec] text-[#a19c91]">
            <UserGroupIcon size={22} weight="duotone" aria-hidden />
          </span>
        </div>
        <div className="mt-4 flex items-center">
          {AVATARS.map((avatar, index) => (
            <span key={avatar.fill} className={index === 0 ? "" : "-ml-2.5"}>
              <FacelessAvatar {...avatar} size={SIZE} />
            </span>
          ))}
          <span
            className="-ml-2.5 flex shrink-0 items-center justify-center rounded-full bg-[#f3f1ec] text-[14px] font-semibold text-[#8a857a] ring-[2.5px] ring-white"
            style={{ width: SIZE, height: SIZE }}
          >
            +?
          </span>
        </div>
      </div>
    </div>
  );
}
