import ContentMotion from "@/components/motion/content-motion";
import { contentMotionRoot, reveal } from "@/components/motion/reveal-props";
import JsonLd from "@/components/json-ld";
import { canonical, organizationId, websiteId, founderId } from "@/lib/seo";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "../marketing-layout.module.css";

export const metadata: Metadata = pageMetadata({
  title: "About TopoStitch & Founder Jacob Galito",
  description:
    "Meet Jacob Galito, the founder of TopoStitch, an independent, disabled veteran-, minority-, Asian American- and LGBTQ+-owned 3D production company.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <main id="main-content" className={`${styles.page} ${contentMotionRoot}`}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AboutPage",
              "@id": canonical("/about#page"),
              url: canonical("/about"),
              name: "About TopoStitch and founder Jacob Galito",
              isPartOf: { "@id": websiteId },
              about: [{ "@id": organizationId }, { "@id": founderId }],
            },
            {
              "@type": "Person",
              "@id": founderId,
              name: "Jacob Galito",
              url: canonical("/about"),
              jobTitle: "Founder",
              worksFor: { "@id": organizationId },
              description:
                "Founder of TopoStitch, U.S. Navy veteran, former Ario co-founder and Creative Director, with a background in product design and immersive technology.",
            },
          ],
        }}
      />
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p {...reveal("eyebrow", 45, true)} className={styles.salesLabel}>ABOUT TOPOSTITCH</p>
          <h1 {...reveal("heading", 0, true)}>Built for people who make real things.</h1>
          <p {...reveal("copy", 90, true)}>
            We help brands and their production partners give shoppers a closer look
            at physical products, and prepare models teams can use beyond one listing.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            {...reveal("image", 85)}
            className={styles.aboutImage}
            src="/cup.webp"
            alt="Ceramic mug with a textured glaze and a visible handle"
            width={800}
            height={800}
            sizes="(max-width: 850px) 100vw, 650px"
          />
        </figure>
      </section>
      <section className={styles.section} aria-labelledby="why-topostitch">
        <div className={styles.sectionIntro}>
          <p {...reveal("eyebrow")} className={styles.salesLabel}>WHY WE EXIST</p>
          <h2 {...reveal("heading", 40)} id="why-topostitch">
            A product’s digital life shouldn’t start over with every project.
          </h2>
          <p {...reveal("copy", 85)}>
            A physical product can become a storefront model, an augmented
            reality experience or part of an interactive story. But getting
            there often means rebuilding the same work: finding source files,
            checking dimensions, preparing materials and figuring out what the
            next platform needs.
          </p>
        </div>
        <div className={`${styles.grid} ${styles.two}`}>
          <article {...reveal("card", 45)} className={styles.card}>
            <h3>The model is a starting point</h3>
            <p>
              We agree on what the model should show and where it needs to work.
              That gives your team a clearer handoff and a starting point for
              adapting the model to another listing or catalog.
            </p>
          </article>
          <article {...reveal("card", 80)} className={styles.card}>
            <h3>Start with the work people need done</h3>
            <p>
              Today, that means supported 3D production for merchants,
              manufacturers, agencies and developers. Working with real products
              helps us understand what should become repeatable—and what still
              needs an experienced person’s judgment.
            </p>
          </article>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="founder-story">
        <div className={styles.sectionIntro}>
          <p {...reveal("eyebrow")} className={styles.salesLabel}>JACOB GALITO · FOUNDER</p>
          <h2 {...reveal("heading", 40)} id="founder-story">Designer. Builder. Founder.</h2>
          <p {...reveal("copy", 85)}>
            TopoStitch grows out of nearly two decades of Jacob’s work across
            product design, 3D, augmented and virtual reality, spatial computing
            and immersive technology.
          </p>
          <p {...reveal("copy", 115)}>
            Jacob holds an MFA in Media Design and is pursuing an MS in
            Innovation and Entrepreneurship.
          </p>
        </div>
        <div className={`${styles.grid} ${styles.two}`}>
          <article {...reveal("card", 45)} className={styles.card}>
            <h3>12 years as a U.S. Navy Mass Communication Specialist</h3>
            <p>
              Across active duty and reserve service, Jacob spent 12 years
              working in videography, photography, and print and layout design.
              His work included art direction for a monthly Navy magazine.
            </p>
          </article>
          <article {...reveal("card", 80)} className={styles.card}>
            <h3>Government contracting and 3D capture</h3>
            <p>
              On multiple contracts supporting the U.S. Navy and Air Force,
              Jacob worked across product design, front-end development, 3D
              production, and quality assurance.
            </p>
            <p>
              He used on-site photography, 360° imagery, and LiDAR, along with
              photogrammetry and Gaussian splatting, to capture real spaces and
              prepare 3D assets for interactive experiences.
            </p>
          </article>
          <article {...reveal("card", 115)} className={styles.card}>
            <h3>Ario co-founder and design lead</h3>
            <p>
              As a co-founder and Creative Director at Ario, Jacob led product
              design for an industrial AR platform that connected digital
              information to real objects and spaces.
            </p>
          </article>
          <article {...reveal("card", 150)} className={styles.card}>
            <h3>The problem that kept coming back</h3>
            <p>
              Capture and presentation tools improved, but the knowledge around
              an object could still become fragmented. Models, source imagery,
              measurements, annotations and project decisions ended up separated
              across teams and platforms.
            </p>
            <p>
              TopoStitch began with a question: how can each new project build
              on what came before? That question connects our production
              services today with our longer-term ambition to build automation
              infrastructure for 3D production.
            </p>
          </article>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="prior-experience">
        <div className={styles.sectionIntro}>
          <p {...reveal("eyebrow")} className={styles.salesLabel}>SELECTED PRIOR EXPERIENCE</p>
          <h2 {...reveal("heading", 40)} id="prior-experience">
            Experience connecting objects, places and stories.
          </h2>
          <p {...reveal("copy", 85)}>
            These projects are part of Jacob’s professional history before
            TopoStitch. They are not a TopoStitch customer list or an
            endorsement of this company.
          </p>
        </div>
        <div className={`${styles.grid} ${styles.two}`}>
          <article {...reveal("card", 45)} className={styles.card}>
            <h3>Ario Technologies</h3>
            <p><strong>Co-founder, Creative Director and Product Design Lead</strong></p>
            <p>
              Jacob led design for Ario’s industrial AR platform across mobile
              and web. He is named as a co-inventor on Ario’s{" "}
              <a href="https://patents.google.com/patent/US20200042793A1/en">published U.S. patent application</a>.
            </p>
            <p><a href="https://www.lavosbit.com/ario">View the Ario case study</a></p>
          </article>
          <article {...reveal("card", 80)} className={styles.card}>
            <h3>Zacapa Rum: Enchanting Moments</h3>
            <p><strong>Senior Designer at Grow</strong></p>
            <p>
              Jacob designed responsive layouts, prototypes, and scene assets for
              Zacapa’s real-time 3D marketing site, which received FWA of the Day.
            </p>
            <p><a href="https://www.lavosbit.com/zacapa">View the Zacapa case study</a></p>
          </article>
          <article {...reveal("card", 115)} className={styles.card}>
            <h3>Old Dominion University’s Barry Art Museum</h3>
            <p>
              Created an augmented reality experience supporting digital
              engagement with the museum during the mask-mandate period.
            </p>
            <p><a href="https://www.lavosbit.com/barry-art-museum">View the Barry Art Museum case study</a></p>
          </article>
          <article {...reveal("card", 150)} className={styles.card}>
            <h3>White House Historical Association</h3>
            <p>
              Created two augmented reality experiences connecting historical
              interpretation with spatial digital experiences.
            </p>
            <p><a href="https://www.lavosbit.com/whha">View the White House Historical Association case study</a></p>
          </article>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="ownership">
        <div className={styles.sectionIntro}>
          <p {...reveal("eyebrow")} className={styles.salesLabel}>WHO WE ARE</p>
          <h2 {...reveal("heading", 40)} id="ownership">
            Independent. Founder-led. Rooted in lived experience.
          </h2>
          <p {...reveal("copy", 85)}>
            TopoStitch LLC is a small business based in Richmond, Virginia. We
            create and prepare 3D product assets for brands, retailers, and
            agencies. You work directly with founder Jacob Galito from the first
            conversation through delivery.
          </p>
        </div>
        <div className={`${styles.grid} ${styles.two}`}>
          <article {...reveal("card", 45)} className={styles.card}>
            <h3>Disabled veteran-owned</h3>
            <p>
              Founded and led by Jacob Galito, a disabled U.S. Navy veteran
              whose background spans service, design, visual storytelling and
              technology.
            </p>
          </article>
          <article {...reveal("card", 80)} className={styles.card}>
            <h3>Minority-owned</h3>
            <p>
              An independent, minority-owned company bringing a
              multidisciplinary perspective to product development and
              entrepreneurship.
            </p>
          </article>
          <article {...reveal("card", 115)} className={styles.card}>
            <h3>Asian American-owned</h3>
            <p>
              Jacob is Filipino American. That heritage is part of the founder’s
              story and the identity of the company he is building.
            </p>
          </article>
          <article {...reveal("card", 150)} className={styles.card}>
            <h3>LGBTQ+-owned</h3>
            <p>
              TopoStitch is LGBTQ+-owned and founder-led, with a commitment to
              building a company that reflects a broader range of people,
              perspectives and creative communities.
            </p>
          </article>
        </div>
        <p {...reveal("copy", 60)} className={styles.note}>
          <strong>Startup Virginia Idea Factory.</strong> TopoStitch interviewed
          and surveyed prospective customers to learn where 3D work slows down
          and which problems to tackle first.
        </p>
      </section>

      <section className={`${styles.section} ${styles.action}`}>
        <h2 {...reveal("heading")}>Show us what you’re working on.</h2>
        <p {...reveal("copy", 60)}>
          Bring a product, an existing asset or a workflow question. We’ll help
          you identify the next step.
        </p>
        <Link {...reveal("action", 105)} className={styles.button} href="/contact">
          Talk about your project
        </Link>
      </section>
      <ContentMotion />
    </main>
  );
}
