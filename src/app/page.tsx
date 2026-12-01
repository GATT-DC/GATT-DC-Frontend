import Footer from "@/components/layout/Footer";
import IntroSplash from "@/components/layout/IntroSplash";
import Navbar from "@/components/layout/Navbar";
import ScrollPager from "@/components/layout/ScrollPager";
import StackSection from "@/components/layout/StackSection";
import Comments from "@/components/sections/Comments";
import { getBoardMembers, getCommunityStats, getLandingContent } from "@/lib/landing";
import Description from "@/components/sections/Description";
import DiscoverGatt from "@/components/sections/DiscoverGatt";
import Hero from "@/components/sections/Hero";
import History from "@/components/sections/History";
import JoinCommunity from "@/components/sections/JoinCommunity";
import MemberFundraiser from "@/components/sections/MemberFundraiser";
import MonthlyNetworking from "@/components/sections/MonthlyNetworking";
import WhereItAllBegan from "@/components/sections/WhereItAllBegan";

const SECTION_COUNT = 2;

export default async function Home() {
  const [content, board, community] = await Promise.all([getLandingContent(), getBoardMembers(), getCommunityStats()]);
  return (
    <>
      <IntroSplash />
      <Navbar />
      <main>
        {/* Contenedor propio para que las secciones sticky se liberen al
            terminar el paginado y el contenido siguiente quede debajo. */}
        <div>
          <ScrollPager sectionCount={SECTION_COUNT}>
            <StackSection zIndex={10}>
              <Hero index={0} />
            </StackSection>
            <StackSection zIndex={20}>
              <Description index={1} />
            </StackSection>
          </ScrollPager>
        </div>
        <History />
        <WhereItAllBegan />
        <DiscoverGatt board={board} />
        <Comments items={content?.testimonials} />
        <MonthlyNetworking />
        <MemberFundraiser progress={content?.fundraiser.progress} remaining={content?.fundraiser.remaining} />
        <JoinCommunity stats={community} />
      </main>
      <Footer />
    </>
  );
}
