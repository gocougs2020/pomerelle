import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Note, PageHero, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { RFID_CARD } from "@/content/prices";
import { storeLinks } from "@/content/store";
import { telHref } from "@/lib/contact-links";
import { getBusiness } from "@/lib/settings";

const SCHOOL_EMAIL = "crystal@pomerelle.com";

export const metadata: Metadata = {
  title: "School program",
  description:
    "How school ski clubs book trips to Pomerelle, and how parents sign students up in the online store. Every student needs a Pomerelle card to ride the lifts.",
  alternates: { canonical: "/school-groups" },
};

function Steps({ children }: { children: ReactNode }) {
  return <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg marker:font-bold marker:text-night">{children}</ol>;
}

export default async function SchoolGroupsPage() {
  const business = await getBusiness();
  const link = "font-semibold text-night underline";

  return (
    <>
      <PageHero
        path="/school-groups"
        title="School program"
        photo={photos.groupLesson}
        intro={
          <p>
            School ski clubs give students the chance to learn a winter sport, make being active part of their routine, and pick up a sport they can enjoy for life.
          </p>
        }
        actions={
          <>
            <a href={`mailto:${SCHOOL_EMAIL}`} className="btn btn-sun px-6 text-lg">
              Email us to book your dates
            </a>
            <a href="#sign-up" className="btn btn-ghost px-6 text-lg text-white">
              How students sign up
            </a>
          </>
        }
      />

      <Section
        id="supervisors"
        title="For ski club supervisors"
        intro={
          <p>
            Email{" "}
            <a href={`mailto:${SCHOOL_EMAIL}`} className={link}>
              {SCHOOL_EMAIL}
            </a>{" "}
            with the details below, and we&apos;ll get back to you as soon as we can to confirm your dates.
          </p>
        }
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="rounded-sign bg-white p-6 ring-1 ring-line">
            <h3 className="type-headline text-2xl text-night">What to include in your email</h3>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-lg marker:text-pine">
              <li>Your school&apos;s name, in the subject line</li>
              <li>Your name</li>
              <li>The dates you&apos;d like to come</li>
              <li>Your preferred day of the week, and a second choice in case that day isn&apos;t available</li>
              <li>How many trips you&apos;re planning</li>
              <li>What time you plan to arrive and leave</li>
              <li>How many students are taking part</li>
              <li>Whether you want permission codes required to sign up</li>
            </ul>
          </div>
          <div className="space-y-8">
            <div>
              <h3 className="type-headline text-2xl text-night">Permission codes</h3>
              <p className="mt-3 text-lg">
                If you ask for permission codes, you hand them out to your students and their parents. They need a code to buy the program in the online store. Most
                schools use them.
              </p>
            </div>
            <div>
              <h3 className="type-headline text-2xl text-night">On trip days</h3>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-lg marker:text-pine">
                <li>We email you a list of the students who have signed up.</li>
                <li>Each student&apos;s Pomerelle card comes loaded with their tickets for the program.</li>
                <li>At the end of the day, students leave their cards with you.</li>
                <li>
                  On your next trip, hand the cards out on the bus. Students with rentals can then go straight to the rental shop when you arrive.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="sign-up"
        tone="frost"
        title="How parents sign students up"
        intro={
          <p>
            Students sign up for the school program in our online store. The steps below are detailed, but the process is quicker and simpler than it looks.
          </p>
        }
        aside={
          <a href={storeLinks.home} className="btn btn-night">
            Go to the online store
          </a>
        }
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <h3 className="type-headline text-2xl text-night">Before you start</h3>
            <ul className="mt-4 list-disc space-y-3 pl-6 text-lg marker:text-pine">
              <li>
                Parents{" "}
                <a href={storeLinks.register} className={link}>
                  create a store account
                </a>{" "}
                first. That lets you link your children to your account, sign their waivers, and assign their passes to them when you check out.
              </li>
              <li>Everyone needs a signed waiver and a current selfie (no hat or glasses) on their account to ride the lifts.</li>
              <li>
                Every student needs a Pomerelle card ({RFID_CARD}) to take part. The card is their lift ticket, and they need to have it with them. If your student
                doesn&apos;t have one, add it to your cart.
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <Note title="Already have a Pomerelle card and account?">
              <p>
                Create a separate account just for ski club. If you don&apos;t, the student&apos;s existing card will be deactivated. For the new account, enter the
                school&apos;s name as the first name, and the student&apos;s first and last name as the last name.
              </p>
              <p className="mt-2">This doesn&apos;t apply to homeschool and college programs.</p>
            </Note>
            <Note title="Don't see your school in the store?" tone="sky">
              <p>
                If you know your school is taking part, its ski dates haven&apos;t been confirmed yet. Your school should be posted soon.
              </p>
            </Note>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <h3 className="type-headline text-2xl text-night">Add the program to your cart</h3>
            <Steps>
              <li>
                Open the{" "}
                <a href={storeLinks.home} className={link}>
                  online store
                </a>
                , go to the school programs, find your school&apos;s category, and select View product.
              </li>
              <li>Select your school.</li>
              <li>Add a Pomerelle card, if your student needs one.</li>
              <li>Add rentals, if needed.</li>
              <li>Select Add to cart.</li>
              <li>Enter the permission code from your ski club supervisor, if your school uses one.</li>
              <li>Select Continue shopping to add passes for other students.</li>
              <li>Select Sign up, or Login if you already have an account, in the top right corner of the store.</li>
              <li>Enter the parent&apos;s information, then select Register or Continue.</li>
              <li>Select Checkout at the bottom of the page.</li>
            </Steps>
          </div>
          <div>
            <h3 className="type-headline text-2xl text-night">Check out</h3>
            <Steps>
              <li>
                <span className="font-semibold text-night">Assign guests to products.</span> Select Assign guest, choose Create new guest near the bottom of the menu, fill
                in the student&apos;s information, then select Create guest and Complete. Repeat until everyone in your family is added and assigned, then select
                Continue. You can use the same parent email and phone number for every youth account.
              </li>
              <li>
                <span className="font-semibold text-night">Agreement.</span> Select Start process and agree to sections 1 to 5. Check Confirm, select Agree and submit,
                then Continue.
              </li>
              <li>
                <span className="font-semibold text-night">Billing information.</span> Create a new address and fill in your billing details.
              </li>
              <li>
                <span className="font-semibold text-night">Card details.</span> Enter your credit card, then select Add credit card.
              </li>
              <li>
                <span className="font-semibold text-night">Review your order.</span> Check that your items and the total are correct, confirm that the products
                can&apos;t be transferred, and select Pay now.
              </li>
              <li>
                <span className="font-semibold text-night">Confirmation.</span> Upload pass photos if you haven&apos;t already.
              </li>
            </Steps>
          </div>
        </div>

        <p className="mt-12 text-lg">
          Questions about signing up? Call{" "}
          <a href={telHref(business.phone)} className={`whitespace-nowrap ${link}`}>
            {business.phone}
          </a>{" "}
          or email{" "}
          <a href={`mailto:${business.email}`} className={link}>
            {business.email}
          </a>
          .
        </p>
      </Section>
    </>
  );
}
