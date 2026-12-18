// LUODAAN DATABASE-NIMINEN OLIO, JOLLA SAADAAN YHTEYS TIETOKANTAAN

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

/** LUODAAN DYNAMODB CLIENT */
export const createDynamoDBClient = () => {
  const dynamoDbClient = new DynamoDBClient({}); // LUODAAN UUSI DYNAMODBCLIENT
  return DynamoDBDocumentClient.from(dynamoDbClient);
};
