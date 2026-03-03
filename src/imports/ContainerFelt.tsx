import svgPaths from "./svg-tndr1lml7l";

function Icon() {
  return (
    <div className="absolute left-[147px] size-[32px] top-0" data-name="Icon">
      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 32 32">
        <g id="Icon" opacity="0.6">
          <path d={svgPaths.p36e1b380} id="Vector" stroke="var(--stroke-0, #F2EDE6)" strokeWidth="1.2" />
          <path d={svgPaths.p8110600} id="Vector_2" stroke="var(--stroke-0, #F2EDE6)" strokeLinejoin="round" strokeWidth="1.2" />
          <path d={svgPaths.p37f569f0} id="Vector_3" stroke="var(--stroke-0, #F2EDE6)" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
}

function Heading() {
  return (
    <div className="absolute h-[28px] left-[84.5px] top-[48px] w-[157px]" data-name="Heading 3">
      <p className="-translate-x-1/2 absolute font-['Playfair_Display:Regular',sans-serif] font-normal leading-[28px] left-[78px] text-[#f2ede6] text-[18px] text-center top-0">Felt reads your face</p>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="h-[22.75px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[22.75px] left-[112.86px] text-[#6b6b6b] text-[14px] text-center top-0" style={{ fontVariationSettings: "'opsz' 9" }}>
        One video at a time.
      </p>
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="h-[22.75px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[22.75px] left-[112.41px] text-[#6b6b6b] text-[14px] text-center top-0" style={{ fontVariationSettings: "'opsz' 9" }}>
        Your face is the only signal.
      </p>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="h-[22.75px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[22.75px] left-[112.5px] text-[#6b6b6b] text-[14px] text-center top-0" style={{ fontVariationSettings: "'opsz' 9" }}>
        No likes. No counts. Just moments.
      </p>
    </div>
  );
}

function Container1() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[6px] h-[80.25px] items-start left-[50.6px] top-[92px] w-[224.789px]" data-name="Container">
      <Paragraph />
      <Paragraph1 />
      <Paragraph2 />
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="absolute h-[19.5px] left-[80.05px] top-[192.25px] w-[165.891px]" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[19.5px] left-[83.5px] text-[12px] text-[rgba(107,107,107,0.5)] text-center top-0" style={{ fontVariationSettings: "'opsz' 9" }}>
        Nothing is recorded or stored.
      </p>
    </div>
  );
}

function Button() {
  return (
    <div className="absolute bg-[#e8a87c] h-[48px] left-0 rounded-[12px] top-[231.75px] w-[326px]" data-name="Button">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:Medium',sans-serif] font-medium leading-[20px] left-[163.09px] text-[#0a0a0a] text-[14px] text-center top-[13.5px]" style={{ fontVariationSettings: "'opsz' 14" }}>
        Allow camera access
      </p>
    </div>
  );
}

function Button1() {
  return (
    <div className="absolute content-stretch flex h-[16px] items-start left-[140.7px] top-[295.75px] w-[44.594px]" data-name="Button">
      <p className="font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[16px] relative shrink-0 text-[12px] text-[rgba(107,107,107,0.5)] text-center" style={{ fontVariationSettings: "'opsz' 9" }}>
        not now
      </p>
    </div>
  );
}

function Container() {
  return (
    <div className="h-[311.75px] relative shrink-0 w-full" data-name="Container">
      <Icon />
      <Heading />
      <Container1 />
      <Paragraph3 />
      <Button />
      <Button1 />
    </div>
  );
}

export default function ContainerFelt() {
  return (
    <div className="bg-[#141414] content-stretch flex flex-col items-start pb-px pt-[29px] px-[29px] relative rounded-[16px] size-full" data-name="Container (felt)">
      <div aria-hidden="true" className="absolute border border-[rgba(255,255,255,0.06)] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <Container />
    </div>
  );
}