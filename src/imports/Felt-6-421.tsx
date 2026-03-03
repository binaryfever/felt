import svgPaths from "./svg-mccz5kd1wz";

function FeltMenu() {
  return (
    <div className="h-[32px] relative shrink-0 w-[35.117px]" data-name="FeltMenu">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start relative size-full">
        <p className="font-['Playfair_Display:Italic',sans-serif] font-normal italic leading-[32px] relative shrink-0 text-[24px] text-[rgba(242,237,230,0.6)] text-center tracking-[0.6px]">felt</p>
      </div>
    </div>
  );
}

function Container1() {
  return <div className="flex-[1_0_0] h-0 min-h-px min-w-px" data-name="Container" />;
}

function Container() {
  return (
    <div className="h-[72px] relative shrink-0 w-full" data-name="Container">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center px-[32px] relative size-full">
          <FeltMenu />
          <Container1 />
        </div>
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="h-[73px] relative shrink-0 w-[1265px]" data-name="Header">
      <div aria-hidden="true" className="absolute border-[rgba(255,255,255,0.06)] border-b border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-px px-[248.5px] relative size-full">
        <Container />
      </div>
    </div>
  );
}

function Heading() {
  return (
    <div className="absolute h-[41.25px] left-0 top-[340px] w-[704px]" data-name="Heading 2">
      <p className="absolute font-['Playfair_Display:Regular',sans-serif] font-normal leading-[41.25px] left-0 text-[#f2ede6] text-[30px] top-[-0.5px]">Sunday Morning, Unedited</p>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="absolute h-[20px] left-0 top-[387.25px] w-[704px]" data-name="Paragraph">
      <p className="absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-0 text-[#6b6b6b] text-[14px] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
        Published 3 days ago
      </p>
    </div>
  );
}

function Container5() {
  return <div className="absolute h-[320px] left-0 top-0 w-[704px]" data-name="Container" style={{ backgroundImage: "linear-gradient(155.556deg, rgb(30, 28, 26) 0%, rgb(20, 20, 20) 40%, rgb(15, 14, 13) 100%)" }} />;
}

function Container6() {
  return <div className="absolute h-[320px] left-0 top-0 w-[704px]" data-name="Container" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg viewBox=\\'0 0 704 320\\' xmlns=\\'http://www.w3.org/2000/svg\\' preserveAspectRatio=\\'none\\'><rect x=\\'0\\' y=\\'0\\' height=\\'100%\\' width=\\'100%\\' fill=\\'url(%23grad)\\' opacity=\\'1\\'/><defs><radialGradient id=\\'grad\\' gradientUnits=\\'userSpaceOnUse\\' cx=\\'0\\' cy=\\'0\\' r=\\'10\\' gradientTransform=\\'matrix(0 -22.627 -49.78 0 352 160)\\'><stop stop-color=\\'rgba(0,0,0,0)\\' offset=\\'0.5\\'/><stop stop-color=\\'rgba(10,10,10,0.6)\\' offset=\\'1\\'/></radialGradient></defs></svg>')" }} />;
}

function Icon() {
  return (
    <div className="h-[26px] relative shrink-0 w-[22px]" data-name="Icon">
      <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 26">
        <g id="Icon">
          <path d="M2 2L20 13L2 24V2Z" fill="var(--fill-0, #E8A87C)" id="Vector" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}

function Container8() {
  return (
    <div className="bg-[rgba(232,168,124,0.12)] relative rounded-[16777200px] shrink-0 size-[64px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        <Icon />
      </div>
    </div>
  );
}

function Container7() {
  return (
    <div className="absolute content-stretch flex h-[320px] items-center justify-center left-0 top-0 w-[704px]" data-name="Container">
      <Container8 />
    </div>
  );
}

function Text() {
  return (
    <div className="absolute bg-[rgba(10,10,10,0.7)] content-stretch flex h-[23.5px] items-start left-[639.2px] px-[10px] py-[4px] rounded-[4px] top-[281.5px] w-[48.805px]" data-name="Text">
      <p className="font-['DM_Mono:Regular',sans-serif] leading-[16px] not-italic relative shrink-0 text-[#6b6b6b] text-[12px]">1:02</p>
    </div>
  );
}

function Container4() {
  return (
    <div className="absolute h-[320px] left-0 overflow-clip rounded-[16px] top-0 w-[704px]" data-name="Container">
      <Container5 />
      <Container6 />
      <Container7 />
      <Text />
    </div>
  );
}

function Section() {
  return (
    <div className="absolute h-[407px] left-[32px] top-[40px] w-[704px]" data-name="Section">
      <Heading />
      <Paragraph />
      <Container4 />
    </div>
  );
}

function Container9() {
  return <div className="bg-[rgba(255,255,255,0.06)] h-px shrink-0 w-full" data-name="Container" />;
}

function Paragraph1() {
  return (
    <div className="h-[30px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Mono:Regular',sans-serif] leading-[30px] left-[106.66px] not-italic text-[#f2ede6] text-[30px] text-center top-0">847</p>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="h-[15px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:Medium',sans-serif] font-medium leading-[15px] left-[107.19px] text-[#6b6b6b] text-[10px] text-center top-0 tracking-[1.8px] uppercase" style={{ fontVariationSettings: "'opsz' 14" }}>
        WATCHED
      </p>
    </div>
  );
}

function Container11() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[8px] h-[53px] items-start left-0 top-0 w-[213.328px]" data-name="Container">
      <Paragraph1 />
      <Paragraph2 />
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="h-[30px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Mono:Regular',sans-serif] leading-[30px] left-[106.66px] not-italic text-[#f2ede6] text-[30px] text-center top-0">612</p>
    </div>
  );
}

function Paragraph4() {
  return (
    <div className="h-[15px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:Medium',sans-serif] font-medium leading-[15px] left-[106.9px] text-[#6b6b6b] text-[10px] text-center top-0 tracking-[1.8px] uppercase" style={{ fontVariationSettings: "'opsz' 14" }}>
        FELT SOMETHING
      </p>
    </div>
  );
}

function Container12() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[8px] h-[53px] items-start left-[245.33px] top-0 w-[213.336px]" data-name="Container">
      <Paragraph3 />
      <Paragraph4 />
    </div>
  );
}

function Paragraph5() {
  return (
    <div className="h-[30px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Mono:Regular',sans-serif] leading-[30px] left-[106.66px] not-italic text-[#f2ede6] text-[30px] text-center top-0">73%</p>
    </div>
  );
}

function Paragraph6() {
  return (
    <div className="h-[15px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['DM_Sans:Medium',sans-serif] font-medium leading-[15px] left-[106.98px] text-[#6b6b6b] text-[10px] text-center top-0 tracking-[1.8px] uppercase" style={{ fontVariationSettings: "'opsz' 14" }}>
        FELT RATE
      </p>
    </div>
  );
}

function Container13() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[8px] h-[53px] items-start left-[490.66px] top-0 w-[213.328px]" data-name="Container">
      <Paragraph5 />
      <Paragraph6 />
    </div>
  );
}

function Container10() {
  return (
    <div className="h-[53px] relative shrink-0 w-full" data-name="Container">
      <Container11 />
      <Container12 />
      <Container13 />
    </div>
  );
}

function Container14() {
  return <div className="bg-[rgba(255,255,255,0.06)] h-px shrink-0 w-full" data-name="Container" />;
}

function Section1() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[32px] h-[119px] items-start left-[32px] top-[471.25px] w-[704px]" data-name="Section">
      <Container9 />
      <Container10 />
      <Container14 />
    </div>
  );
}

function Heading1() {
  return (
    <div className="h-[28px] relative shrink-0 w-full" data-name="Heading 3">
      <p className="absolute font-['Playfair_Display:Regular',sans-serif] font-normal leading-[28px] left-0 text-[#f2ede6] text-[18px] top-0">Where people felt it</p>
    </div>
  );
}

function Icon1() {
  return (
    <div className="h-[82.82px] overflow-clip relative shrink-0 w-full" data-name="Icon">
      <div className="absolute bottom-1/2 left-0 right-0 top-1/2" data-name="Vector">
        <div className="absolute inset-[-1.04px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 703.973 2.07051">
            <path d="M0 1.03525H703.973" id="Vector" opacity="0.3" stroke="var(--stroke-0, #6B6B6B)" strokeWidth="2.07051" />
          </svg>
        </div>
      </div>
      <div className="absolute bottom-1/2 left-0 right-[94.12%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-1.55px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 41.4102 3.10576">
            <path d="M0 1.55288H41.4102" id="Vector" opacity="0.1" stroke="var(--stroke-0, #E8A87C)" strokeWidth="3.10576" />
          </svg>
        </div>
      </div>
      <div className="absolute bottom-1/2 left-[5.88%] right-[91.17%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-2.07px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20.7051 4.14102">
            <path d="M0 2.07051H20.7051" id="Vector" opacity="0.2" stroke="var(--stroke-0, #E8A87C)" strokeWidth="4.14102" />
          </svg>
        </div>
      </div>
      <div className="absolute bottom-1/2 left-[8.83%] right-[85.29%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-4.14px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 41.4102 8.28203">
            <path d="M0 4.14102H41.4102" id="Vector" opacity="0.6" stroke="var(--stroke-0, #E8A87C)" strokeWidth="8.28203" />
          </svg>
        </div>
      </div>
      <div className="absolute inset-[35%_86.23%_35%_10.24%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24.8461 24.8461">
          <path d={svgPaths.pc5ddf00} fill="var(--fill-0, #E8A87C)" id="Vector" opacity="0.25" />
        </svg>
      </div>
      <div className="absolute inset-[42.5%_87.12%_42.5%_11.12%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12.423 12.423">
          <path d={svgPaths.p373adf00} fill="var(--fill-0, #E8A87C)" id="Vector" />
        </svg>
      </div>
      <div className="absolute bottom-1/2 left-[14.71%] right-[70.59%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-1.55px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 103.525 3.10576">
            <path d="M0 1.55288H103.525" id="Vector" opacity="0.1" stroke="var(--stroke-0, #E8A87C)" strokeWidth="3.10576" />
          </svg>
        </div>
      </div>
      <div className="absolute bottom-1/2 left-[29.41%] right-[55.88%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-5.18px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 103.525 10.3525">
            <path d="M0 5.17627H103.525" id="Vector" opacity="0.7" stroke="var(--stroke-0, #E8A87C)" strokeWidth="10.3525" />
          </svg>
        </div>
      </div>
      <div className="absolute inset-[32.5%_59.94%_32.5%_35.94%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 28.9871 28.9871">
          <path d={svgPaths.p2d7c9000} fill="var(--fill-0, #E8A87C)" id="Vector" opacity="0.25" />
        </svg>
      </div>
      <div className="absolute inset-[41.25%_60.97%_41.25%_36.97%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.4936 14.4936">
          <path d={svgPaths.p28cd7280} fill="var(--fill-0, #E8A87C)" id="Vector" />
        </svg>
      </div>
      <div className="absolute bottom-1/2 left-[44.12%] right-[32.35%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-1.55px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 165.641 3.10576">
            <path d="M0 1.55288H165.641" id="Vector" opacity="0.1" stroke="var(--stroke-0, #E8A87C)" strokeWidth="3.10576" />
          </svg>
        </div>
      </div>
      <div className="absolute bottom-1/2 left-[67.65%] right-[17.65%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-4.66px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 103.525 9.31728">
            <path d="M0 4.65864H103.525" id="Vector" opacity="0.65" stroke="var(--stroke-0, #E8A87C)" strokeWidth="9.31728" />
          </svg>
        </div>
      </div>
      <div className="absolute inset-[33.75%_20.09%_33.75%_76.09%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 26.9166 26.9166">
          <path d={svgPaths.p2474000} fill="var(--fill-0, #E8A87C)" id="Vector" opacity="0.25" />
        </svg>
      </div>
      <div className="absolute inset-[42.5%_21.12%_42.5%_77.12%]" data-name="Vector">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12.423 12.423">
          <path d={svgPaths.p373adf00} fill="var(--fill-0, #E8A87C)" id="Vector" />
        </svg>
      </div>
      <div className="absolute bottom-1/2 left-[82.35%] right-0 top-1/2" data-name="Vector">
        <div className="absolute inset-[-1.04px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 124.23 2.07051">
            <path d="M0 1.03525H124.23" id="Vector" opacity="0.1" stroke="var(--stroke-0, #E8A87C)" strokeWidth="2.07051" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Container15() {
  return (
    <div className="content-stretch flex flex-col h-[82.82px] items-start relative shrink-0 w-full" data-name="Container">
      <Icon1 />
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[20px] relative shrink-0 w-[33.602px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Mono:Regular',sans-serif] leading-[20px] left-0 not-italic text-[#e8a87c] text-[14px] top-[-0.5px]">0:08</p>
      </div>
    </div>
  );
}

function Text2() {
  return (
    <div className="h-[20px] relative shrink-0 w-[12.227px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-0 text-[14px] text-[rgba(107,107,107,0.5)] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          —
        </p>
      </div>
    </div>
  );
}

function Text3() {
  return (
    <div className="h-[20px] relative shrink-0 w-[109.789px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Sans:9pt_Italic',sans-serif] font-normal italic leading-[20px] left-0 text-[#6b6b6b] text-[14px] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          the opening shot
        </p>
      </div>
    </div>
  );
}

function Container17() {
  return (
    <div className="content-stretch flex gap-[16px] h-[20px] items-start relative shrink-0 w-full" data-name="Container">
      <Text1 />
      <Text2 />
      <Text3 />
    </div>
  );
}

function Text4() {
  return (
    <div className="h-[20px] relative shrink-0 w-[33.602px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Mono:Regular',sans-serif] leading-[20px] left-0 not-italic text-[#e8a87c] text-[14px] top-[-0.5px]">0:23</p>
      </div>
    </div>
  );
}

function Text5() {
  return (
    <div className="h-[20px] relative shrink-0 w-[12.227px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-0 text-[14px] text-[rgba(107,107,107,0.5)] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          —
        </p>
      </div>
    </div>
  );
}

function Text6() {
  return (
    <div className="h-[20px] relative shrink-0 w-[51.945px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Sans:9pt_Italic',sans-serif] font-normal italic leading-[20px] left-0 text-[#6b6b6b] text-[14px] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          the turn
        </p>
      </div>
    </div>
  );
}

function Container18() {
  return (
    <div className="content-stretch flex gap-[16px] h-[20px] items-start relative shrink-0 w-full" data-name="Container">
      <Text4 />
      <Text5 />
      <Text6 />
    </div>
  );
}

function Text7() {
  return (
    <div className="h-[20px] relative shrink-0 w-[33.602px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Mono:Regular',sans-serif] leading-[20px] left-0 not-italic text-[#e8a87c] text-[14px] top-[-0.5px]">0:47</p>
      </div>
    </div>
  );
}

function Text8() {
  return (
    <div className="h-[20px] relative shrink-0 w-[12.227px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Sans:9pt_Regular',sans-serif] font-normal leading-[20px] left-0 text-[14px] text-[rgba(107,107,107,0.5)] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          —
        </p>
      </div>
    </div>
  );
}

function Text9() {
  return (
    <div className="h-[20px] relative shrink-0 w-[69.195px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['DM_Sans:9pt_Italic',sans-serif] font-normal italic leading-[20px] left-0 text-[#6b6b6b] text-[14px] top-[-0.5px]" style={{ fontVariationSettings: "'opsz' 9" }}>
          the ending
        </p>
      </div>
    </div>
  );
}

function Container19() {
  return (
    <div className="content-stretch flex gap-[16px] h-[20px] items-start relative shrink-0 w-full" data-name="Container">
      <Text7 />
      <Text8 />
      <Text9 />
    </div>
  );
}

function Container16() {
  return (
    <div className="content-stretch flex flex-col gap-[14px] h-[88px] items-start relative shrink-0 w-full" data-name="Container">
      <Container17 />
      <Container18 />
      <Container19 />
    </div>
  );
}

function Section2() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[24px] h-[247px] items-start left-[32px] top-[630.25px] w-[704px]" data-name="Section">
      <Heading1 />
      <Container15 />
      <Container16 />
    </div>
  );
}

function Container3() {
  return (
    <div className="h-[1005.07px] relative shrink-0 w-full" data-name="Container">
      <Section />
      <Section1 />
      <Section2 />
    </div>
  );
}

function Container2() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[1265px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start overflow-clip px-[248.5px] relative rounded-[inherit] size-full">
        <Container3 />
      </div>
    </div>
  );
}

function CreatorDashboard() {
  return (
    <div className="bg-[#0a0a0a] content-stretch flex flex-col h-[1293px] items-start overflow-clip relative shrink-0 w-full" data-name="CreatorDashboard">
      <Header />
      <Container2 />
    </div>
  );
}

function Container20() {
  return <div className="h-0 shrink-0 w-full" data-name="Container" />;
}

function Body() {
  return (
    <div className="absolute bg-[#0a0a0a] content-stretch flex flex-col h-[1293px] items-start left-0 top-0 w-[1265px]" data-name="Body">
      <CreatorDashboard />
      <Container20 />
    </div>
  );
}

function ProtonpassRootB86B() {
  return <div className="absolute h-0 left-0 top-0 w-[1265px]" data-name="Protonpass-root-b86b" />;
}

export default function Felt() {
  return (
    <div className="bg-white relative size-full" data-name="felt">
      <Body />
      <ProtonpassRootB86B />
    </div>
  );
}