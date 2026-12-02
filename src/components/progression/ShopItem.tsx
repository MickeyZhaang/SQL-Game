import styled from "styled-components";
import { Button, HeadingThree, Tooltip, theme } from "../ui";

const protectionDescription =
  "Preserves your streak when you restart an unsolved run. One protection is consumed automatically.";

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
      <CardHeader>
        <Shield viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2 20 5v6c0 5-3 8.5-8 11-5-2.5-8-6-8-11V5l8-3Z" />
        </Shield>
        <Tooltip label={protectionDescription}>
          <Information aria-hidden="true">i</Information>
        </Tooltip>
      </CardHeader>
      <Product>
        <ProductName>Streak protection</ProductName>
        <Owned>OWNED × {protections}</Owned>
      </Product>
      <CardFooter>
        <Price aria-label={`${cost} coins`}>
          <Coin viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 6v12m3-9c-.5-1-1.5-1.5-3-1.5-2 0-3 1-3 2.5 0 3 6 1 6 4 0 1.5-1 2.5-3 2.5-1.5 0-2.5-.5-3-1.5" />
          </Coin>
          × {cost}
        </Price>
        <PurchaseButton disabled={currency < cost} onClick={onPurchase}>
          Purchase
        </PurchaseButton>
      </CardFooter>
    </Card>
  );
}

const Card = styled.article`
  display: flex;
  flex-direction: column;
  width: min(100%, 15rem);
  aspect-ratio: 1;
  padding: ${theme.space.xl};
  border: 1px solid ${theme.color.borderStrong};
  border-radius: ${theme.radius.default};
  background: ${theme.color.surfaceRaised};
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Product = styled.div`
  display: grid;
  gap: ${theme.space.sm};
  margin: auto 0;
`;

const ProductName = styled(HeadingThree)`
  max-width: 10rem;
  line-height: ${theme.font.lineHeight.body};
`;

const Owned = styled.span`
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.label};
  line-height: ${theme.font.lineHeight.body};
  letter-spacing: ${theme.font.tracking.caps};
`;

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${theme.space.md};
`;

const Price = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space.sm};
  color: ${theme.color.accent};
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.detail};
  line-height: ${theme.font.lineHeight.body};
`;

const PurchaseButton = styled(Button)`
  flex-shrink: 0;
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

const Information = styled.span`
  display: grid;
  width: 22px;
  height: 22px;
  color: ${theme.color.textMuted};
  border: 1px solid ${theme.color.borderStrong};
  border-radius: ${theme.radius.pill};
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.label};
  place-items: center;
`;
