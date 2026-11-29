"use client";

import { createMotionConfig, MotionChain, MotionText } from "motion-provider";

export const motionConfig = createMotionConfig({
  layer_0_1_1_3: {
    type: "MotionText",
    props: {
      animation: {
        mode: ["fadeUp", "fadeIn"],
        duration: 0.6,
        delay: 0,
        easing: "ease-out",
      },
      elementType: "p",
      config: {
        mode: "words",
        duration: 0.08,
        delayLogic: "linear",
        seed: 42,
        maxDelay: 3,
      },
    },
  },
  layer_0_1_1_5: {
    type: "MotionText",
    props: {
      animation: {
        mode: "clipDown",
        duration: 0.9,
        delay: 0.1,
        easing: "ease-out",
      },
      elementType: "p",
      config: {
        mode: "words",
        duration: 0.04,
        delayLogic: "linear",
        seed: 42,
        maxDelay: 3,
      },
    },
  },
  layer_0_1_3: {
    type: "MotionChain",
    props: {
      animation: {
        mode: "flash",
        duration: 0.3,
        delay: 0.05,
        easing: "ease-out",
      },
      config: {
        duration: 0.07,
        delayLogic: "linear",
        seed: 42,
        maxDelay: 3,
      },
      elementType: "li",
    },
  },
});

export default function AnimatedComponent() {
  return (
    <>
      <section
        id={"features"}
        aria-labelledby={"features-heading"}
        className={"bg-slate-900"}
      >
        {"\n  "}
        <div
          className={"mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"}
        >
          {"\n    "}
          <div className={"mx-auto max-w-2xl text-center"}>
            {"\n      "}
            <h2
              className={
                "text-sm font-semibold uppercase tracking-wide text-indigo-400"
              }
            >
              {"Features"}
            </h2>
            {"\n      "}
            <MotionText
              {...motionConfig.layer_0_1_1_3.props}
              id={"features-heading"}
              wrapperClassName={
                "mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl"
              }
            >
              {"\n        Everything you need to run on real numbers\n      "}
            </MotionText>
            {"\n      "}
            <MotionText
              {...motionConfig.layer_0_1_1_5.props}
              wrapperClassName={"mt-4 text-lg leading-8 text-slate-400"}
            >
              {
                "\n        One source of truth for finance, sales, and product, without a data team on call.\n      "
              }
            </MotionText>
            {"\n    "}
          </div>
          {"\n\n    "}
          <ul
            role={"list"}
            className={
              "mx-auto mt-14 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3"
            }
          >
            <MotionChain
              {...motionConfig.layer_0_1_3.props}
              className={"rounded-2xl bg-slate-950 p-6 ring-1 ring-white/10"}
            >
              <>
                {"\n        "}
                <span
                  className={
                    "flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500 text-white"
                  }
                >
                  {"\n          "}
                  <svg
                    className={"h-6 w-6"}
                    fill={"none"}
                    viewBox={"0 0 24 24"}
                    strokeWidth={"1.5"}
                    stroke={"currentColor"}
                    aria-hidden={"true"}
                  >
                    {"\n            "}
                    <path
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      d={"M3 3v18h18M7 15l4-4 3 3 5-6"}
                    ></path>
                    {"\n          "}
                  </svg>
                  {"\n        "}
                </span>
                {"\n        "}
                <h3 className={"mt-5 text-lg font-semibold text-white"}>
                  {"Live revenue metrics"}
                </h3>
                {"\n        "}
                <p className={"mt-2 text-sm leading-6 text-slate-400"}>
                  {
                    "MRR, ARR, churn, and expansion update as invoices land. No nightly exports."
                  }
                </p>
                {"\n      "}
              </>
              <>
                {"\n        "}
                <span
                  className={
                    "flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500 text-white"
                  }
                >
                  {"\n          "}
                  <svg
                    className={"h-6 w-6"}
                    fill={"none"}
                    viewBox={"0 0 24 24"}
                    strokeWidth={"1.5"}
                    stroke={"currentColor"}
                    aria-hidden={"true"}
                  >
                    {"\n            "}
                    <path
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      d={
                        "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                      }
                    ></path>
                    {"\n          "}
                  </svg>
                  {"\n        "}
                </span>
                {"\n        "}
                <h3 className={"mt-5 text-lg font-semibold text-white"}>
                  {"Five-minute setup"}
                </h3>
                {"\n        "}
                <p className={"mt-2 text-sm leading-6 text-slate-400"}>
                  {
                    "Connect Stripe, HubSpot, or Postgres with read-only credentials and get your first report."
                  }
                </p>
                {"\n      "}
              </>
              <>
                {"\n        "}
                <span
                  className={
                    "flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500 text-white"
                  }
                >
                  {"\n          "}
                  <svg
                    className={"h-6 w-6"}
                    fill={"none"}
                    viewBox={"0 0 24 24"}
                    strokeWidth={"1.5"}
                    stroke={"currentColor"}
                    aria-hidden={"true"}
                  >
                    {"\n            "}
                    <path
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      d={"M12 6v6l4 2m5-2a9 9 0 11-18 0 9 9 0 0118 0z"}
                    ></path>
                    {"\n          "}
                  </svg>
                  {"\n        "}
                </span>
                {"\n        "}
                <h3 className={"mt-5 text-lg font-semibold text-white"}>
                  {"Forecasting"}
                </h3>
                {"\n        "}
                <p className={"mt-2 text-sm leading-6 text-slate-400"}>
                  {
                    "Scenario-based projections built from your own pipeline and renewal history."
                  }
                </p>
                {"\n      "}
              </>
              <>
                {"\n        "}
                <span
                  className={
                    "flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500 text-white"
                  }
                >
                  {"\n          "}
                  <svg
                    className={"h-6 w-6"}
                    fill={"none"}
                    viewBox={"0 0 24 24"}
                    strokeWidth={"1.5"}
                    stroke={"currentColor"}
                    aria-hidden={"true"}
                  >
                    {"\n            "}
                    <path
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      d={
                        "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                      }
                    ></path>
                    {"\n          "}
                  </svg>
                  {"\n        "}
                </span>
                {"\n        "}
                <h3 className={"mt-5 text-lg font-semibold text-white"}>
                  {"Shared workspaces"}
                </h3>
                {"\n        "}
                <p className={"mt-2 text-sm leading-6 text-slate-400"}>
                  {
                    "Role-based views let finance, sales, and leadership see the same numbers, filtered for them."
                  }
                </p>
                {"\n      "}
              </>
              <>
                {"\n        "}
                <span
                  className={
                    "flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500 text-white"
                  }
                >
                  {"\n          "}
                  <svg
                    className={"h-6 w-6"}
                    fill={"none"}
                    viewBox={"0 0 24 24"}
                    strokeWidth={"1.5"}
                    stroke={"currentColor"}
                    aria-hidden={"true"}
                  >
                    {"\n            "}
                    <path
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      d={
                        "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                      }
                    ></path>
                    {"\n          "}
                  </svg>
                  {"\n        "}
                </span>
                {"\n        "}
                <h3 className={"mt-5 text-lg font-semibold text-white"}>
                  {"SOC 2 Type II"}
                </h3>
                {"\n        "}
                <p className={"mt-2 text-sm leading-6 text-slate-400"}>
                  {
                    "Encryption at rest and in transit, SSO, and a full audit log on every plan."
                  }
                </p>
                {"\n      "}
              </>
              <>
                {"\n        "}
                <span
                  className={
                    "flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500 text-white"
                  }
                >
                  {"\n          "}
                  <svg
                    className={"h-6 w-6"}
                    fill={"none"}
                    viewBox={"0 0 24 24"}
                    strokeWidth={"1.5"}
                    stroke={"currentColor"}
                    aria-hidden={"true"}
                  >
                    {"\n            "}
                    <path
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      d={
                        "M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                      }
                    ></path>
                    {"\n          "}
                  </svg>
                  {"\n        "}
                </span>
                {"\n        "}
                <h3 className={"mt-5 text-lg font-semibold text-white"}>
                  {"Smart alerts"}
                </h3>
                {"\n        "}
                <p className={"mt-2 text-sm leading-6 text-slate-400"}>
                  {
                    "Get a Slack or email message when a key account’s usage drops or a payment fails."
                  }
                </p>
                {"\n      "}
              </>
            </MotionChain>
          </ul>
          {"\n  "}
        </div>
        {"\n"}
      </section>
    </>
  );
}
