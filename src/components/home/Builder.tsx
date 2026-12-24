import Image from "next/image";

export function Builder() {
  return (
    <section id="studio" aria-labelledby="studio-h" className="sec">
      <div className="wrap grid12 items-end gap-y-10">
        <div className="frame col-span-12 aspect-square md:col-span-5">
          <Image src="/studio/hamza-marzak.jpg" alt="Hamza Marzak in profile, in front of a lime halo." fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <h2 id="studio-h" className="d bl-h">Led by the founder, from first call to training.</h2>
          <p className="body mt-8">I&apos;m Hamza Marzak, founder of ClarityOps. I built the first version of this system for an investment team in Los Angeles. They already paid for a CRM, but the work got lost after the lead came in. Today each person starts the morning with an email of their own open tasks. I lead every build myself.</p>
          <a href="/work/bourbon-holdings" className="tlink mt-6">See the case study</a>
        </div>
      </div>
    </section>
  );
}
