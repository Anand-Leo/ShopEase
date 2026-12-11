import React from 'react';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';

const Container = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }) =>
    theme.colors.background};
`;

const Message = styled.Text`
  color: #78716C;
  font-size: 14px;
  margin-top: 15px;
`;

export default function Loader({
  message = 'Loading...',
}) {
  return (
    <Container>
      <ActivityIndicator
        size="large"
        color="#C5A880"
      />

      <Message>{message}</Message>
    </Container>
  );
}