import React from 'react';
import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from './CustomButton';

const Container = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 32px;
`;

const IconCircle = styled.View`
  width: 100px;
  height: 100px;
  border-radius: 50px;
  background-color: #E8DED0;
  justify-content: center;
  align-items: center;
  margin-bottom: 24px;
`;

const Title = styled.Text`
  color: #1C1917;
  font-size: 23px;
  font-weight: 700;
  text-align: center;
`;

const Description = styled.Text`
  color: #78716C;
  font-size: 15px;
  text-align: center;
  line-height: 23px;
  margin-top: 10px;
  margin-bottom: 24px;
`;

export default function EmptyState({
  icon = 'bag-outline',
  title = 'Nothing here yet',
  description = '',
  buttonTitle,
  onPress,
}) {
  return (
    <Container>
      <IconCircle>
        <Ionicons
          name={icon}
          size={44}
          color="#1C1917"
        />
      </IconCircle>

      <Title>{title}</Title>

      <Description>{description}</Description>

      {buttonTitle && (
        <CustomButton
          title={buttonTitle}
          onPress={onPress}
        />
      )}
    </Container>
  );
}