import React from 'react';
import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';

const Card = styled.TouchableOpacity`
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 18px;
  overflow: hidden;
  margin-bottom: 16px;
`;

const ImageContainer = styled.View`
  position: relative;
  background-color: #EDE8E0;
`;

const ProductImage = styled.Image`
  width: 100%;
  aspect-ratio: 1;
`;

const Discount = styled.View`
  position: absolute;
  top: 10px;
  left: 10px;
  background-color: #1C1917;
  border-radius: 8px;
  padding: 5px 8px;
`;

const DiscountText = styled.Text`
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 600;
`;

const Content = styled.View`
  padding: 12px;
`;

const Category = styled.Text`
  color: #78716C;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const Name = styled.Text`
  font-size: 15px;
  font-weight: 600;
  color: #1C1917;
  margin-top: 5px;
`;

const PriceRow = styled.View`
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 8px;
`;

const Price = styled.Text`
  color: #1C1917;
  font-size: 16px;
  font-weight: 700;
`;

const OriginalPrice = styled.Text`
  color: #A8A29E;
  font-size: 12px;
  text-decoration-line: line-through;
  margin-left: 7px;
`;

const RatingRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: 8px;
`;

const Rating = styled.Text`
  color: #78716C;
  font-size: 12px;
  margin-left: 4px;
`;

export default function ProductCard({
  product,
  onPress,
  style,
}) {
  const discount =
    product.originalPrice > product.price
      ? Math.round(
          (1 - product.price / product.originalPrice) * 100
        )
      : 0;

  const formatPrice = (price) =>
    Number(price).toLocaleString('en-IN');

  return (
    <Card
      onPress={onPress}
      activeOpacity={0.85}
      style={style}
    >
      <ImageContainer>
        <ProductImage
          source={{ uri: product.imageUrl }}
          resizeMode="cover"
        />

        {discount > 0 && (
          <Discount>
            <DiscountText>-{discount}%</DiscountText>
          </Discount>
        )}
      </ImageContainer>

      <Content>
        <Category>{product.category}</Category>

        <Name numberOfLines={2}>
          {product.name}
        </Name>

        <PriceRow>
          <Price>₹{formatPrice(product.price)}</Price>

          {discount > 0 && (
            <OriginalPrice>
              ₹{formatPrice(product.originalPrice)}
            </OriginalPrice>
          )}
        </PriceRow>

        <RatingRow>
          <Ionicons
            name="star"
            size={14}
            color="#C5A880"
          />

          <Rating>{product.rating || 'New'}</Rating>
        </RatingRow>
      </Content>
    </Card>
  );
}