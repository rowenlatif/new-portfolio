"use client";

import ScrollStory, { type StoryStep } from "@/components/ScrollStory";

// Mid-fi to hi-fi to a working prototype, told on one Maximo screen that gains
// fidelity as you scroll: the workspace on the left renders the chart (with
// the table fallback under it), and the Assistant chat on the right answers
// with a chart tile. Made-up data in Carbon's style, not the IBM screens.

const DATA = [
  { site: "BOS", value: 12 },
  { site: "NYC", value: 18 },
  { site: "CHI", value: 9 },
  { site: "ATL", value: 31 },
  { site: "DEN", value: 14 },
];
const FOCUS = 3;

// What a teammate's own utterance brings back in the live preview (step 04)
const OPEN_DATA = [
  { site: "BOS", value: 22 },
  { site: "NYC", value: 14 },
  { site: "CHI", value: 27 },
  { site: "ATL", value: 11 },
  { site: "DEN", value: 19 },
];

const steps: StoryStep[] = [
  {
    title: "Mid-fi: finding the shape of the answer",
    body: "I started in mid-fi, working out how a chart lives across the workspace and the Assistant chat beside it, and when to fall back to a table.",
  },
  {
    title: "Hi-fi: bringing in Carbon and Graphite",
    body: "In hi-fi I refined every detail and brought the designs into IBM's Carbon and Graphite design systems, so the charts would feel like part of Maximo.",
  },
  {
    title: "Prototyping in Bob",
    body: "Then I built it. Bob is IBM's AI-powered development partner, and with it I turned the designs into working charts with real hover states, so I could test, refine and test again.",
  },
  {
    title: "Opening it up to the team",
    body: "So the whole team could try it without Bob, I set up a Git repo with a CSM query. Anyone could type in a user utterance and get a live preview of how the answer would look in the design.",
  },
];

/** A grey stand-in for a line of text while the screen is still mid-fi. */
function Line({ w, dark = false }: { w: string; dark?: boolean }) {
  return (
    <span
      style={{ width: w }}
      className={`block h-2 rounded-full ${dark ? "bg-neutral-400" : "bg-neutral-300"}`}
    />
  );
}

function Stage({ active }: { active: number }) {
  const mid = active === 0;
  const proto = active === 2;
  const live = active === 3;
  const data = live ? OPEN_DATA : DATA;
  const max = Math.max(...data.map((d) => d.value));
  const top3 = [...data].sort((a, b) => b.value - a.value).slice(0, 3);

  return (
    <div className="relative pb-20">
      <div
        className={`relative mx-auto w-full overflow-hidden rounded-xl border bg-white text-xs transition-[border-color,box-shadow] duration-700 ${
          mid
            ? "border-dashed border-neutral-300"
            : "border-neutral-200 shadow-[0_18px_40px_-24px_rgba(15,98,254,0.45)]"
        }`}
      >
        {/* App header */}
        <div
          className={`flex h-8 items-center gap-2 px-3 transition-colors duration-700 ${mid ? "bg-neutral-200" : "bg-[#161616]"}`}
        >
          {mid ? (
            <Line w="72px" dark />
          ) : (
            <>
              <span className="text-white">
                IBM <span className="font-semibold">Maximo</span>
              </span>
              <span
                className={`ml-auto flex items-center gap-1.5 text-white transition-opacity duration-500 ${live ? "opacity-100" : "opacity-0"}`}
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#42be65]" />
                Live preview
              </span>
            </>
          )}
        </div>

        <div className="flex">
          {/* Workspace: the chart, with the table fallback under it */}
          <div
            className={`min-w-0 flex-1 space-y-3 p-3 transition-colors duration-700 ${mid ? "bg-neutral-50" : "bg-[#f4f4f4]"}`}
          >
            <div className="rounded-md bg-white p-3">
              <div className="mb-3 h-4">
                {mid ? (
                  <Line w="55%" dark />
                ) : (
                  <p className="font-medium text-neutral-900">
                    {live ? "Open work orders by site" : "Overdue work orders by site"}
                  </p>
                )}
              </div>
              <div className="flex h-32 items-end gap-2 border-b border-neutral-200">
                {data.map((d, i) => {
                  const focus = i === FOCUS;
                  return (
                    <div
                      key={d.site}
                      className="relative flex h-full flex-1 items-end"
                    >
                      <div
                        // Remounts when the prototype starts, so the bars grow in like the real build
                        key={proto ? "proto" : "static"}
                        style={{
                          height: `${(d.value / max) * 78}%`,
                          animationDelay: `${i * 60}ms`,
                        }}
                        className={`w-full origin-bottom transition-[height,background-color] duration-700 ${proto ? "bar-grow" : ""} ${
                          mid
                            ? "rounded-sm bg-neutral-300"
                            : proto && focus
                              ? "bg-[#0043ce]"
                              : "bg-[#0f62fe]"
                        }`}
                      />
                      {focus && (
                        <>
                          <div
                            className={`absolute bottom-[52%] right-[70%] whitespace-nowrap rounded bg-[#161616] px-2 py-1 text-white transition-all duration-500 ${
                              proto
                                ? "translate-y-0 opacity-100 delay-500"
                                : "translate-y-1 opacity-0"
                            }`}
                          >
                            31 overdue
                          </div>
                          <svg
                            aria-hidden
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            className={`absolute left-1/2 top-1/2 transition-all duration-700 ${
                              proto
                                ? "translate-x-0 translate-y-0 opacity-100 delay-300"
                                : "translate-x-6 translate-y-6 opacity-0"
                            }`}
                          >
                            <path
                              d="M2 1l11 6-5 1.5L6 14z"
                              fill="#161616"
                              stroke="white"
                              strokeWidth="1"
                            />
                          </svg>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-1.5 flex gap-2">
                {DATA.map((d) => (
                  <span
                    key={d.site}
                    className="flex h-4 flex-1 items-center justify-center text-neutral-500"
                  >
                    {mid ? <Line w="60%" /> : d.site}
                  </span>
                ))}
              </div>
            </div>

            {/* Table fallback, trailing off the bottom of the screen */}
            <div className="relative h-[74px] overflow-hidden rounded-md bg-white px-3 py-2">
              {[
                ["Site", live ? "Open" : "Overdue"],
                ...top3.map((d) => [d.site, String(d.value)]),
              ].map(([a, b], r) => (
                <div
                  key={a}
                  className={`flex h-6 items-center justify-between ${r === 0 ? "border-b border-neutral-200" : ""}`}
                >
                  {mid ? (
                    <>
                      <Line w="28%" dark={r === 0} />
                      <Line w="16%" dark={r === 0} />
                    </>
                  ) : (
                    <>
                      <span
                        className={
                          r === 0
                            ? "font-medium text-neutral-900"
                            : "text-neutral-700"
                        }
                      >
                        {a}
                      </span>
                      <span
                        className={
                          r === 0
                            ? "font-medium text-neutral-900"
                            : "text-neutral-700"
                        }
                      >
                        {b}
                      </span>
                    </>
                  )}
                </div>
              ))}
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white to-transparent"
              />
            </div>
          </div>

          {/* Assistant chat sidebar */}
          <div className="flex w-[38%] shrink-0 flex-col gap-2.5 border-l border-neutral-200 p-3">
            <div className="h-4">
              {mid ? (
                <Line w="60%" dark />
              ) : (
                <p className="font-medium text-neutral-900">Assistant</p>
              )}
            </div>
            <div className="ml-auto w-[88%] rounded-lg bg-neutral-100 px-2.5 py-2 text-neutral-700">
              {mid ? (
                <span className="block space-y-1.5">
                  <Line w="100%" />
                  <Line w="60%" />
                </span>
              ) : (
                live ? "Which sites have the most open work orders?" : "Which sites have the most overdue work orders?"
              )}
            </div>
            <div className="text-neutral-700">
              {mid ? (
                <Line w="80%" />
              ) : (
                <>{live ? "CHI has the most open work orders." : "ATL has nearly twice as many as any other site."}</>
              )}
            </div>
            {/* The chart tile in chat, which opens the chart in the workspace */}
            <div
              className={`rounded-lg border p-2 transition-all duration-700 ${
                mid ? "border-dashed border-neutral-300" : "border-neutral-200"
              } ${proto ? "ring-2 ring-[#0f62fe] ring-offset-1" : ""}`}
            >
              <div className="mb-1.5 flex h-6 items-end gap-1">
                {data.map((d) => (
                  <span
                    key={d.site}
                    style={{ height: `${(d.value / max) * 100}%` }}
                    className={`flex-1 transition-[height,background-color] duration-700 ${mid ? "bg-neutral-300" : "bg-[#0f62fe]"}`}
                  />
                ))}
              </div>
              <div className="h-4">
                {mid ? (
                  <Line w="70%" />
                ) : (
                  <p className="text-neutral-700">{live ? "Open by site" : "Overdue by site"}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The code behind the prototype peeks out over the chat's empty corner once it's
          built in Bob; in the last step it becomes the team's repo and query */}
      <div
        aria-hidden
        className={`absolute -right-[4%] bottom-0 z-10 rounded-lg bg-[#161616] px-4 py-3 font-mono text-xs leading-relaxed whitespace-nowrap text-[#c6c6c6] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.5)] transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          proto || live
            ? `translate-y-0 opacity-100 delay-200 ${live ? "-rotate-2" : "rotate-3"}`
            : "translate-y-6 rotate-0 opacity-0"
        }`}
      >
        {live ? (
          <>
            <p className="text-[#78a9ff]">maximo-charts · main</p>
            <p>$ csm query</p>
            <p className="text-white">&gt; open work orders by site</p>
            <p className="mt-1 text-[#42be65]">✓ preview updated</p>
          </>
        ) : (
          <>
            <p className="text-[#78a9ff]">{"<BarChart"}</p>
            <p className="pl-3">{"data={orders}"}</p>
            <p className="pl-3">{'focus="ATL"'}</p>
            <p className="pl-3">{"onHover={tip}"}</p>
            <p className="text-[#78a9ff]">{"/>"}</p>
            <p className="mt-1 text-[#42be65]">✓ built in Bob</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function IbmChartProcess() {
  return (
    <ScrollStory
      steps={steps}
      stage={(i) => <Stage active={i} />}
      caption="Illustrative, with made-up data. The real screens are confidential."
    />
  );
}
