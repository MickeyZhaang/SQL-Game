import styled from "styled-components";
import {
  Button,
  Modal,
  ModalContent,
  ModalHeading,
  ModalTitle,
  theme,
} from "../ui";
import { ShopItem } from "./ShopItem";

export function ShopModal({
  currency,
  protections,
  cost,
  onPurchase,
  onClose,
}: {
  currency: number;
  protections: number;
  cost: number;
  onPurchase: () => void;
  onClose: () => void;
}) {
  return (
    <Modal labelledBy="shop-title" onClose={onClose}>
      <Dialog>
        <ModalHeading>
          <ModalTitle id="shop-title">Shop</ModalTitle>
        </ModalHeading>
        <ShopSummary>
          <ShopPrompt>Equip for the next challenge</ShopPrompt>
          <Balance aria-label={`${currency} coins`}>
            <Coin viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 6v12m3-9c-.5-1-1.5-1.5-3-1.5-2 0-3 1-3 2.5 0 3 6 1 6 4 0 1.5-1 2.5-3 2.5-1.5 0-2.5-.5-3-1.5" />
            </Coin>
            × {currency}
          </Balance>
        </ShopSummary>
        <ShopGrid>
          <ShopItem
            currency={currency}
            protections={protections}
            cost={cost}
            onPurchase={onPurchase}
          />
        </ShopGrid>
        <CloseButton onClick={onClose}>Return to run</CloseButton>
      </Dialog>
    </Modal>
  );
}

const Dialog = styled(ModalContent)`
  gap: ${theme.space.xxl};
`;

const ShopSummary = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${theme.space.lg};
`;

const ShopPrompt = styled.span`
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.small};
  line-height: ${theme.font.lineHeight.body};
`;

const Balance = styled.strong`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space.sm};
  color: ${theme.color.accent};
  font-family: ${theme.font.family.mono};
  font-size: ${theme.font.size.detail};
  line-height: ${theme.font.lineHeight.body};
`;

const Coin = styled.svg`
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

const ShopGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 15rem));
  gap: ${theme.space.lg};
`;

const CloseButton = styled(Button)`
  align-self: flex-end;
`;
