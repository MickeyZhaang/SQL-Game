import styled from "styled-components";
import { Body, Button, HeadingThree, theme } from "../ui";

export function ShopItem({
  currency,
  protections,
  cost,
  onPurchase,
}: {
  currency: number;
  protections: number;
  cost: number;
  onPurchase: () => void;
}) {
  return (
    <Card>
      <CardHeading>
        <Shield viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2 20 5v6c0 5-3 8.5-8 11-5-2.5-8-6-8-11V5l8-3Z" />
        </Shield>
        <HeadingThree>Streak protection</HeadingThree>
        <Owned>OWNED {protections}</Owned>
      </CardHeading>
      <Description>
        Preserve your streak when you restart an unsolved run. One protection is
        consumed automatically.
      </Description>
      <PurchaseRow>
        <Price>
          <Coin viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 6v12m3-9c-.5-1-1.5-1.5-3-1.5-2 0-3 1-3 2.5 0 3 6 1 6 4 0 1.5-1 2.5-3 2.5-1.5 0-2.5-.5-3-1.5" />
          </Coin>
          {cost} credits
        </Price>
        <Button disabled={currency < cost} onClick={onPurchase}>
          Purchase
        </Button>
      </PurchaseRow>
    </Card>
  );
}

const Card = styled.article`
  display: grid;
  gap: ${theme.space.lg};
  padding: ${theme.space.xl};
  border: 1px solid ${theme.color.borderStrong};
  border-radius: ${theme.radius.default};
  background: ${theme.color.surfaceRaised};
`;

const CardHeading = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.space.sm};
  flex-wrap: wrap;
`;

const Owned = styled.span`
  margin-left: auto;
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.label};
  letter-spacing: ${theme.font.tracking.caps};
`;

const Description = styled(Body)`
  color: ${theme.color.textSecondary};
`;

const PurchaseRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${theme.space.lg};
`;

const Price = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space.sm};
  color: ${theme.color.accent};
  font-size: ${theme.font.size.detail};
`;

const Shield = styled.svg`
  width: 24px;
  height: 24px;
  fill: none;
  stroke: ${theme.color.accent};
  stroke-width: 1.7;
  stroke-linejoin: round;
`;

const Coin = styled(Shield)`
  width: 18px;
  height: 18px;
  stroke-linecap: round;
`;
