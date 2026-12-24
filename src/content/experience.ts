export type Job = {
  company: string;
  role: string;
  dates: string;
  points: string[];
};

export const experience: Job[] = [
  {
    company: "Allure Digital",
    role: "AI Automation Intern",
    dates: "Nov 2026 to now",
    points: [
      "Building a pipeline that crawls a WordPress site, researches it, drafts a redesign plan with three design directions, and generates a Next.js frontend.",
      "Built the control panel that runs it, with an agent inside, so nobody has to prompt a chat window.",
    ],
  },
  {
    company: "Muhaimin Tech",
    role: "Full Stack Intern",
    dates: "Nov to Dec 2025",
    points: [
      "Built React and Tailwind screens and connected them to REST APIs.",
      "Wrote backend services in Java and Spring Boot with MySQL.",
    ],
  },
  {
    company: "Stech.ai",
    role: "AI Intern",
    dates: "Aug to Nov 2024",
    points: [
      "Turned news broadcasts into a dataset of 1,000 to 1,500 frames with an FFmpeg pipeline.",
      "Designed the label categories and wrote the guidelines a human annotator followed.",
    ],
  },
  {
    company: "BTech",
    role: "QA Tester (contract), Lebara",
    dates: "Mar to Aug 2023",
    points: [
      "Tested a telecom platform from release v2 to v6: number transfers, balances and packages.",
      "Tracked defects in Jira, checked APIs in Postman and data in Elasticsearch.",
    ],
  },
];
