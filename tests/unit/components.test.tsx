import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/contact/contact-form";
import { CommandPalette } from "@/components/navigation/command-palette";
import { InteractiveTerminal } from "@/components/terminal/interactive-terminal";
import type { TerminalPortfolioData } from "@/types/domain";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
  usePathname: () => "/",
}));

const sampleTerminalData: TerminalPortfolioData = {
  profile: {
    fullName: "Md Tanvir Hossain",
    headline: "Engineering Ideas Into Functional Systems.",
    shortBio: "B.Sc. in CSE graduate from Varendra University.",
    location: "Bangladesh",
    publicEmail: "mdtanvir.engr@gmail.com",
    availabilityStatus: "Open to Software Engineering & IT Opportunities",
    resumeUrl: null,
    socialLinks: { github: "https://github.com/tanvireven" },
  },
  projects: [
    {
      title: "LibraX — University LMS",
      slug: "librax-library-management-php",
      shortDescription: "Core PHP 8 & MySQL university library platform.",
      technologies: ["PHP 8", "MySQL"],
      githubUrl: "https://github.com/tanvireven/librax-library-management-php",
      liveUrl: null,
    },
  ],
  skillGroups: [
    {
      name: "Databases",
      skills: [{ name: "MySQL (InnoDB)", proficiency: "Working Knowledge" }],
    },
  ],
  experiences: [
    {
      roleTitle: "IoT & Automation Development Intern",
      organization: "Business Automation Ltd.",
      period: "Editable in CMS",
      type: "internship",
    },
  ],
  education: [
    {
      degree: "B.Sc. in Computer Science & Engineering",
      institution: "Varendra University",
      period: "Editable in CMS",
    },
  ],
  posts: [],
};

describe("ContactForm Component", () => {
  it("submits valid form data and renders success confirmation", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, message: "Message sent successfully." }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<ContactForm />);

    await user.type(screen.getByLabelText(/Your Name/i), "Hiring Manager");
    await user.type(screen.getByLabelText(/Email Address/i), "hiring@example.com");
    await user.type(screen.getByLabelText(/Subject/i), "Interview Invitation");
    await user.type(
      screen.getByLabelText(/Message/i),
      "We would like to discuss a software engineering position with you."
    );
    await user.click(screen.getByRole("button", { name: /Send Message/i }));

    expect(await screen.findByRole("status")).toHaveTextContent("Message sent successfully.");
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/contact",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("surfaces server validation errors cleanly", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: false, error: "Message must be at least 10 characters." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<ContactForm />);
    await user.click(screen.getByRole("button", { name: /Send Message/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Message must be at least 10 characters."
    );
  });
});

describe("InteractiveTerminal Component", () => {
  it("executes known commands, handles unknown commands, and supports history + clear", async () => {
    const user = userEvent.setup();
    render(<InteractiveTerminal data={sampleTerminalData} />);

    const input = screen.getByPlaceholderText(/Type 'help'/i);

    await user.type(input, "projects{enter}");
    expect(screen.getByText(/LibraX — University LMS/i)).toBeInTheDocument();

    await user.type(input, "foobar{enter}");
    expect(screen.getByText(/Command not found: 'foobar'/i)).toBeInTheDocument();

    // Up-arrow recalls previous command
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("foobar");

    await user.clear(input);
    await user.type(input, "clear{enter}");
    expect(screen.queryByText(/LibraX — University LMS/i)).not.toBeInTheDocument();
  });
});

describe("CommandPalette Component", () => {
  it("opens on Ctrl+K, indexes search results, filters items, and navigates on Enter", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          projects: [
            {
              title: "LibraX — University LMS",
              slug: "librax-library-management-php",
              short_description: "Core PHP 8 & MySQL LMS",
            },
          ],
          posts: [],
          resumeUrl: null,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<CommandPalette />);

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });

    const combobox = await screen.findByRole("combobox");
    await user.type(combobox, "LibraX");

    await waitFor(() => {
      expect(screen.getByText("LibraX — University LMS")).toBeInTheDocument();
    });

    await user.keyboard("{Enter}");
    expect(pushMock).toHaveBeenCalledWith("/projects/librax-library-management-php");
  });
});