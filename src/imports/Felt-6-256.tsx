function Container() {
  return <div className="absolute bg-gradient-to-b from-[#0d0c0b] h-[1293px] left-0 to-[#0a0a0a] top-0 via-1/2 via-[#0a0a0a] w-[1265px]" data-name="Container" />;
}

function Container1() {
  return <div className="absolute h-[1293px] left-0 top-0 w-[1265px]" data-name="Container" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg viewBox=\\'0 0 1265 1293\\' xmlns=\\'http://www.w3.org/2000/svg\\' preserveAspectRatio=\\'none\\'><rect x=\\'0\\' y=\\'0\\' height=\\'100%\\' width=\\'100%\\' fill=\\'url(%23grad)\\' opacity=\\'1\\'/><defs><radialGradient id=\\'grad\\' gradientUnits=\\'userSpaceOnUse\\' cx=\\'0\\' cy=\\'0\\' r=\\'10\\' gradientTransform=\\'matrix(0 -111.23 -108.82 0 632.5 387.9)\\'><stop stop-color=\\'rgba(232,168,124,0.04)\\' offset=\\'0\\'/><stop stop-color=\\'rgba(0,0,0,0)\\' offset=\\'0.7\\'/></radialGradient></defs></svg>')" }} />;
}

function Heading() {
  return (
    <div className="h-[201.594px] relative shrink-0 w-[361.922px]" data-name="Heading 1">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid font-['Playfair_Display:Regular',sans-serif] font-normal leading-[100.8px] relative size-full text-[#f2ede6] text-[96px] tracking-[-2.4px]">
        <p className="absolute left-0 top-0">That was</p>
        <p className="absolute left-0 top-[100.8px]">real.</p>
      </div>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="absolute h-[29.25px] left-0 top-0 w-[309.172px]" data-name="Paragraph">
      <p className="absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[29.25px] left-0 text-[#6b6b6b] text-[18px] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
        No algorithm chose this for you.
      </p>
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="absolute h-[29.25px] left-0 top-[45.25px] w-[309.172px]" data-name="Paragraph">
      <p className="absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[29.25px] left-0 text-[#6b6b6b] text-[18px] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
        No metric measured your worth.
      </p>
    </div>
  );
}

function Container6() {
  return <div className="absolute bg-[rgba(232,168,124,0.3)] h-px left-0 top-[94.5px] w-[48px]" data-name="Container" />;
}

function Paragraph2() {
  return (
    <div className="absolute h-[29.25px] left-0 top-[115.5px] w-[309.172px]" data-name="Paragraph">
      <p className="absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[29.25px] left-0 text-[#f2ede6] text-[18px] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
        You just watched, and felt something.
      </p>
    </div>
  );
}

function Container5() {
  return (
    <div className="h-[144.75px] relative shrink-0 w-full" data-name="Container">
      <Paragraph />
      <Paragraph1 />
      <Container6 />
      <Paragraph2 />
    </div>
  );
}

function Container4() {
  return (
    <div className="h-[153px] relative shrink-0 w-[309px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Container5 />
      </div>
    </div>
  );
}

function Container3() {
  return (
    <div className="h-[201.594px] relative shrink-0 w-[896px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-end justify-between relative size-full">
        <Heading />
        <Container4 />
      </div>
    </div>
  );
}

function Container2() {
  return (
    <div className="absolute content-stretch flex h-[1225px] items-center justify-center left-0 top-0 w-[1265px]" data-name="Container">
      <Container3 />
    </div>
  );
}

function Button() {
  return (
    <div className="h-[20px] relative shrink-0 w-[64px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-[32px] text-[14px] text-[rgba(232,168,124,0.8)] text-center top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          Start over
        </p>
      </div>
    </div>
  );
}

function Container7() {
  return (
    <div className="absolute content-stretch flex h-[20px] items-start justify-center left-[184.5px] top-[1225px] w-[896px]" data-name="Container">
      <Button />
    </div>
  );
}

function FeltMenu() {
  return (
    <div className="absolute content-stretch flex h-[32px] items-start left-[24px] top-[24px] w-[35.117px]" data-name="FeltMenu">
      <p className="font-['Playfair_Display:Italic',sans-serif] font-normal italic leading-[32px] relative shrink-0 text-[24px] text-[rgba(242,237,230,0.6)] text-center tracking-[0.6px]">felt</p>
    </div>
  );
}

function Closure() {
  return (
    <div className="bg-[#0a0a0a] h-[1293px] overflow-clip relative shrink-0 w-full" data-name="Closure">
      <Container />
      <Container1 />
      <Container2 />
      <Container7 />
      <FeltMenu />
    </div>
  );
}

function Container8() {
  return <div className="h-0 shrink-0 w-full" data-name="Container" />;
}

function Body() {
  return (
    <div className="absolute bg-[#0a0a0a] content-stretch flex flex-col h-[1293px] items-start left-0 top-0 w-[1265px]" data-name="Body">
      <Closure />
      <Container8 />
    </div>
  );
}

function Text() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[123.891px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Playfair_Display:Regular',sans-serif] font-normal leading-[48px] left-[62px] text-[48px] text-[rgba(242,237,230,0.7)] text-center top-0 tracking-[-1.2px]">Home</p>
      </div>
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[20px] relative shrink-0 w-[140.508px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-[70.5px] text-[14px] text-[rgba(107,107,107,0.5)] text-center top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          Back to the beginning
        </p>
      </div>
    </div>
  );
}

function Button1() {
  return (
    <div className="h-[76px] relative shrink-0 w-[141px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[8px] items-center relative size-full">
        <Text />
        <Text1 />
      </div>
    </div>
  );
}

function Text2() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[127.492px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Playfair_Display:Regular',sans-serif] font-normal leading-[48px] left-[64.5px] text-[48px] text-[rgba(242,237,230,0.7)] text-center top-0 tracking-[-1.2px]">Watch</p>
      </div>
    </div>
  );
}

function Text3() {
  return (
    <div className="h-[20px] relative shrink-0 w-[82.727px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-[41.5px] text-[14px] text-[rgba(107,107,107,0.5)] text-center top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          Start a video
        </p>
      </div>
    </div>
  );
}

function Button2() {
  return (
    <div className="h-[76px] relative shrink-0 w-[127px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[8px] items-center relative size-full">
        <Text2 />
        <Text3 />
      </div>
    </div>
  );
}

function Text4() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[260.164px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Playfair_Display:Regular',sans-serif] font-normal leading-[48px] left-[130px] text-[48px] text-[rgba(242,237,230,0.7)] text-center top-0 tracking-[-1.2px]">Creator view</p>
      </div>
    </div>
  );
}

function Text5() {
  return (
    <div className="h-[20px] relative shrink-0 w-[164.672px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-[82.5px] text-[14px] text-[rgba(107,107,107,0.5)] text-center top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          See how your videos land
        </p>
      </div>
    </div>
  );
}

function Button3() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[260px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[8px] items-center relative size-full">
        <Text4 />
        <Text5 />
      </div>
    </div>
  );
}

function Navigation() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[40px] h-[308px] items-center left-[502.41px] top-[492.5px] w-[260.164px]" data-name="Navigation">
      <Button1 />
      <Button2 />
      <Button3 />
    </div>
  );
}

function Button4() {
  return (
    <div className="absolute h-[20px] left-[1198.59px] top-[32px] w-[34.414px]" data-name="Button">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-[17.5px] text-[14px] text-[rgba(107,107,107,0.5)] text-center top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
        close
      </p>
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="absolute h-[28px] left-[619.33px] top-[1233px] w-[26.336px]" data-name="Paragraph">
      <p className="absolute font-['Playfair_Display:Italic',sans-serif] font-normal italic leading-[28px] left-0 text-[18px] text-[rgba(242,237,230,0.2)] top-0 tracking-[0.45px]">felt</p>
    </div>
  );
}

function FeltMenu1() {
  return (
    <div className="absolute bg-[#0a0a0a] h-[1293px] left-0 top-0 w-[1265px]" data-name="FeltMenu">
      <Navigation />
      <Button4 />
      <Paragraph3 />
    </div>
  );
}

function ProtonpassRoot32B() {
  return <div className="absolute h-0 left-0 top-0 w-[1265px]" data-name="Protonpass-root-32b0" />;
}

export default function Felt() {
  return (
    <div className="bg-white relative size-full" data-name="felt">
      <Body />
      <FeltMenu1 />
      <ProtonpassRoot32B />
    </div>
  );
}