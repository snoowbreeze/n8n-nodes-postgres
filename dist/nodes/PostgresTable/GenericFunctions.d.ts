import type { IDataObject } from 'n8n-workflow';
import type { IExecuteFunctions, ILoadOptionsFunctions } from 'n8n-workflow';
import { Client } from 'pg';
export interface PostgresCredentials {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
    allowUnauthorizedCerts?: boolean;
    ssl?: string;
    maxConnections?: number;
    sshTunnel?: boolean;
}
export declare function getPgClient(context: IExecuteFunctions | ILoadOptionsFunctions): Promise<Client>;
export declare function quoteIdentifier(name: string): string;
export interface ColumnDefinition {
    name: string;
    type: string;
    varcharLength?: number;
    numericPrecision?: number;
    numericScale?: number;
    primaryKey?: boolean;
    notNull?: boolean;
    unique?: boolean;
    defaultValue?: string;
    useDefault?: boolean;
}
export declare function buildColumnSql(column: ColumnDefinition): string;
export declare function buildCreateTableSql(schema: string, tableName: string, columns: ColumnDefinition[], ifNotExists: boolean): string;
export declare function parseColumnsFromParameters(columnsData: IDataObject): ColumnDefinition[];
