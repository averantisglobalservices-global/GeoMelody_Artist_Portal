"use client";
import { Music, CalendarDays, Cake, Mail, Smartphone } from "lucide-react";
import { getDateParts, formatCreated } from "@/lib/timeline";

const GOLD = "#f5c542";
const LINE_GRAY = "#b8b8b8";
const TICK_GRAY = "#a8a8a8";

// Core dot plus two translucent rings (the box-shadows), and a glow on the
// active one — built with inline styles because the shadow stack is awkward
// to express as a Tailwind arbitrary value.
const NODE_STYLES = {
  active: {
    background: "#5fc43c",
    boxShadow:
      "0 0 0 8px rgba(95,196,60,0.35), 0 0 0 11px rgba(95,196,60,0.15), 0 0 18px 4px rgba(95,196,60,0.45)",
  },
  idle: {
    background: "#9c9c9c",
    boxShadow:
      "0 0 0 8px rgba(156,156,156,0.35), 0 0 0 11px rgba(156,156,156,0.15)",
  },
};

const SAMPLE_ITEMS = [
  { id: 1, type: "album", title: "First Album", date: "2026-08-01", createdAt: "2026-09-12T00:30:00", trackCount: 0, imageUrl: "" },
  { id: 2, type: "track", title: "First Album", date: "2026-08-02", createdAt: "2026-09-12T00:30:00", trackCount: 0, imageUrl: "" },
  { id: 3, type: "event", title: "First Album", date: "2026-08-02", createdAt: "2026-09-12T00:30:00", trackCount: 0, imageUrl: "" },
  { id: 4, type: "track", title: "First Album", date: "2026-08-03", createdAt: "2026-09-12T00:30:00", trackCount: 0, imageUrl: "" },
];

function TimelineRow({ item, index, total, activeIndex, onItemClick }) {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const isActive = index === activeIndex;
  const { day, month, weekday } = getDateParts(item.date);

  // Gold runs from the top down through the line that leaves the active
  // node; everything after that is gray.
  //   segment above this row = the one between the previous row and this one
  //   segment below this row = the one between this row and the next one
  const aboveColor = index <= activeIndex + 1 ? GOLD : LINE_GRAY;
  const belowColor = index <= activeIndex ? GOLD : LINE_GRAY;

  const Content = onItemClick ? "button" : "div";
  const contentProps = onItemClick
    ? { type: "button", onClick: () => onItemClick(item) }
    : {};

  return (
    // No vertical padding on the row: the node column has to stretch the
    // full row height so its line segments meet the next row's segments.
    // Spacing comes from min-h instead.
    <div className="flex items-center min-h-[166px]">
      {/* Date */}
      <div className="flex-shrink-0 w-[163px] pl-5">
        <div className="inline-flex flex-col text-white">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[48px] leading-none font-extrabold">{day}</span>
            <span className="text-[22px] leading-none font-semibold">{month}</span>
          </div>
          <span className="text-[22px] leading-tight italic text-right">
            {weekday}
          </span>
        </div>
      </div>

      {/* Node column — exactly as wide as the node's outer ring, so the
          tick that follows starts at the ring's edge */}
      <div className="relative flex-shrink-0 w-[46px] self-stretch flex items-center justify-center">
        {!isFirst && (
          <span
            className="absolute left-1/2 top-0 h-1/2 w-[3px] -translate-x-1/2"
            style={{ background: aboveColor }}
          />
        )}
        {!isLast && (
          <span
            className="absolute left-1/2 bottom-0 h-1/2 w-[3px] -translate-x-1/2"
            style={{ background: belowColor }}
          />
        )}
        <span
          className="relative z-10 block w-6 h-6 rounded-full"
          style={isActive ? NODE_STYLES.active : NODE_STYLES.idle}
        />
      </div>

      {/* Tick from the node to the type label */}
      <span
        className="flex-shrink-0 w-[30px] h-0.5"
        style={{ background: isActive ? GOLD : TICK_GRAY }}
      />

      {/* Rotated type label. writing-mode (rather than a transform) makes
          the rotated text take up its real space in the layout. */}
      <span className="flex-shrink-0 ml-2 mr-5 text-[22px] font-extrabold uppercase tracking-[0.14em] text-white/20 select-none [writing-mode:vertical-rl] rotate-180">
        {item.type}
      </span>

      {/* Thumbnail + details */}
      <Content
        {...contentProps}
        className={`flex items-center gap-4 min-w-0 pr-5 text-left ${
          onItemClick ? "cursor-pointer" : ""
        }`}
      >
        <div className="flex-shrink-0 w-[140px] h-[102px] rounded-2xl overflow-hidden bg-white/10">
          {item.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
          )}
        </div>

        <div className="min-w-0">
          <h3 className="text-xl leading-7 font-semibold text-white truncate">
            {item.title}
          </h3>

          {/* Events have no tracks — leave trackCount off and this line
              simply doesn't render. */}
          {typeof item.trackCount === "number" && (
            <p className="flex items-center gap-2 mt-1.5 text-[17px] leading-6 text-white/90">
              <Music size={20} className="text-amber-400 flex-shrink-0" />
              {item.trackCount} {item.trackCount === 1 ? "Track" : "Tracks"}
            </p>
          )}

          {item.createdAt && (
            <p className="flex items-center gap-2 mt-1 text-base leading-6 text-white/90">
              <CalendarDays size={20} className="text-white/40 flex-shrink-0" />
              Created : {formatCreated(item.createdAt)}
            </p>
          )}
        </div>
      </Content>
    </div>
  );
}

export default function ReleaseManagement({
  items = SAMPLE_ITEMS,
  activeIndex = 0, // which node is highlighted green; -1 for none
  onItemClick,
  maxHeight, // e.g. "640px" to make the list scroll, as in the design
}){


 if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-[#2e0c48] p-10 text-center text-white/40 text-sm">
        Nothing on the timeline yet.
      </div>
    );
  }

    return (


        <div className="flex gap-7 h-full">
            <div className="xl:w-1/2 lg:w-2/3 ">
      <div className="rounded-3xl overflow-hidden bg-card-gradient h-full">
      <div
        className="overflow-y-auto py-2"
        style={maxHeight ? { maxHeight } : undefined}
      >
        {items.map((item, index) => (
          <TimelineRow
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            activeIndex={activeIndex}
            onItemClick={onItemClick}
          />
        ))}
      </div>
    </div>
            </div>
             <div className="xl:w-1/2 lg:w-1/3 h-full">
                 <img src="/Registration.jpg" className="w-full h-60 rounded-[10px]" />
          <div className="px-10 mt-[-100px] z-10 relative ">
            <div className="h-[calc(100vh-400px)] scroll-smooth overflow-y-auto scrollbar-thin scrollbar-track-[#411753] scrollbar-thumb-amber-500">
              <div className="bg-[#260031] p-5 rounded-[10px] ">
                <div className="flex gap-3 items-center">
                  <div
                    className="w-25 h-25 rounded-full p-[3px]"
                    style={{
                      background:
                        "conic-gradient(from 180deg, #f5c542, #8b5cf6, #f5c542)",
                    }}
                  >
                    <div className="w-full h-full rounded-full bg-[#2a1440] flex items-center justify-center overflow-hidden ">
                      <img
                        src="/boy.png"
                        alt="profile"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-[24px] font-medium mb-2 leading-none">
                      Indra_Rockz
                    </h4>
                    <ul className=" flex items-center gap-4">
                      <li className="text-[16px] flex items-center gap-2">
                        <span className="w-3 h-3 bg-white rounded-full block"></span>{" "}
                        Singer
                      </li>
                      <li className="text-[16px] flex items-center gap-2">
                        <span className="w-3 h-3 bg-white rounded-full block"></span>{" "}
                        Composer
                      </li>
                      <li className="text-[16px] flex items-center gap-2">
                        <span className="w-3 h-3 bg-white rounded-full block"></span>
                        Lyricst
                      </li>
                    </ul>
                  </div>
                </div>
             
              </div>
            </div>
          </div>
            </div>
        </div>





      
    )
}