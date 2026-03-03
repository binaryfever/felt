function FeltMenu() {
  return (
    <div className="h-[48px] relative shrink-0 w-full" data-name="FeltMenu">
      <p className="-translate-x-1/2 absolute font-['Playfair_Display:Italic',sans-serif] font-normal italic leading-[48px] left-[35px] text-[#f2ede6] text-[48px] text-center top-0 tracking-[1.2px]">felt</p>
    </div>
  );
}

function Container1() {
  return (
    <div className="absolute content-stretch flex flex-col h-[51px] items-start left-[273.55px] top-[392.05px] w-[70px]" data-name="Container">
      <FeltMenu />
    </div>
  );
}

function Heading() {
  return (
    <div className="absolute font-['Playfair_Display:Regular',sans-serif] font-normal h-[158px] left-[32px] text-[#f2ede6] text-[72px] text-center top-[490.55px] tracking-[-1.8px] w-[553px]" data-name="Heading 1">
      <p className="-translate-x-1/2 absolute leading-[79.2px] left-[277.63px] top-[-0.5px]">Something worth</p>
      <p className="-translate-x-1/2 absolute leading-[0] left-[277px] text-[0px] top-[78.7px]">
        <span className="leading-[79.2px]">{`your full `}</span>
        <span className="font-['Playfair_Display:Italic',sans-serif] italic leading-[79.2px] text-[rgba(232,168,124,0.9)]">attention.</span>
      </p>
    </div>
  );
}

function EmailInput() {
  return (
    <div className="bg-[rgba(20,20,20,0.6)] h-[46px] relative rounded-[12px] shrink-0 w-full" data-name="Email Input">
      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex items-center px-[16px] py-[12px] relative size-full">
          <p className="font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[14px] text-[rgba(107,107,107,0.5)]" style={{ fontVariationSettings: "'opsz' 9" }}>
            Email
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border border-[rgba(255,255,255,0.06)] border-solid inset-0 pointer-events-none rounded-[12px]" />
    </div>
  );
}

function PasswordInput() {
  return (
    <div className="bg-[rgba(20,20,20,0.6)] h-[46px] relative rounded-[12px] shrink-0 w-full" data-name="Password Input">
      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex items-center px-[16px] py-[12px] relative size-full">
          <p className="font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[14px] text-[rgba(107,107,107,0.5)]" style={{ fontVariationSettings: "'opsz' 9" }}>
            Password
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border border-[rgba(255,255,255,0.06)] border-solid inset-0 pointer-events-none rounded-[12px]" />
    </div>
  );
}

function Button() {
  return (
    <div className="bg-[#e8a87c] h-[48px] relative rounded-[12px] shrink-0 w-full" data-name="Button">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:Medium',sans-serif] font-medium leading-[20px] left-[160.36px] text-[#0a0a0a] text-[14px] text-center top-[13.5px]" style={{ fontVariationSettings: "'opsz' 14" }}>
        Sign in
      </p>
    </div>
  );
}

function Container3() {
  return (
    <div className="content-stretch flex flex-col gap-[12px] h-[164px] items-start relative shrink-0 w-full" data-name="Container">
      <EmailInput />
      <PasswordInput />
      <Button />
    </div>
  );
}

function Paragraph() {
  return (
    <div className="content-stretch flex h-[16px] items-start relative shrink-0 w-full" data-name="Paragraph">
      <p className="flex-[1_0_0] font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[0] min-h-px min-w-px relative text-[12px] text-[rgba(107,107,107,0.4)] text-center whitespace-pre-wrap" style={{ fontVariationSettings: "'opsz' 9" }}>
        <span className="leading-[16px]">{`No account? `}</span>
        <span className="leading-[16px] text-[rgba(107,107,107,0.7)]">Create one</span>
      </p>
    </div>
  );
}

function Container2() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[16px] h-[196px] items-start left-[148.66px] top-[704.95px] w-[320px]" data-name="Container">
      <Container3 />
      <Paragraph />
    </div>
  );
}

function Container() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[617.336px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <Container1 />
        <Heading />
        <Container2 />
      </div>
    </div>
  );
}

function Onboarding() {
  return (
    <div className="bg-[#0a0a0a] content-stretch flex flex-col h-[1293px] items-center overflow-clip relative shrink-0 w-full" data-name="Onboarding">
      <Container />
    </div>
  );
}

function Container4() {
  return <div className="h-0 shrink-0 w-full" data-name="Container" />;
}

function Body() {
  return (
    <div className="absolute bg-[#0a0a0a] content-stretch flex flex-col h-[1293px] items-start left-0 top-0 w-[1776px]" data-name="Body">
      <Onboarding />
      <Container4 />
    </div>
  );
}

function ProtonpassRootA8D() {
  return <div className="absolute h-0 left-0 top-0 w-[1265px]" data-name="Protonpass-root-a8d7" />;
}

export default function Felt() {
  return (
    <div className="bg-white relative size-full" data-name="felt">
      <Body />
      <ProtonpassRootA8D />
    </div>
  );
}