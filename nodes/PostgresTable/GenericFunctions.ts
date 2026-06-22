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

export async function getPgClient(
	context: IExecuteFunctions | ILoadOptionsFunctions,
): Promise<Client> {
	const credentials = (await context.getCredentials('postgres')) as PostgresCredentials;

	const client = new Client({
		host: credentials.host,
		port: credentials.port,
		database: credentials.database,
		user: credentials.user,
		password: credentials.password,
		ssl: credentials.allowUnauthorizedCerts
			? { rejectUnauthorized: false }
			: credentials.ssl && credentials.ssl !== 'disable'
				? { rejectUnauthorized: true }
				: undefined,
	});

	await client.connect();
	return client;
}

export function quoteIdentifier(name: string): string {
	const sanitized = name.trim().replace(/"/g, '');
	if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(sanitized)) {
		throw new Error(`Недопустимое имя «${name}». Используйте только латиницу, цифры и _`);
	}
	return `"${sanitized}"`;
}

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

export function buildColumnSql(column: ColumnDefinition): string {
	const parts: string[] = [quoteIdentifier(column.name)];

	switch (column.type) {
		case 'varchar':
			const len = column.varcharLength && column.varcharLength > 0 ? column.varcharLength : 255;
			parts.push(`VARCHAR(${len})`);
			break;
		case 'numeric':
			const precision = column.numericPrecision && column.numericPrecision > 0 ? column.numericPrecision : 10;
			const scale = column.numericScale ?? 0;
			parts.push(`NUMERIC(${precision}, ${scale})`);
			break;
		case 'serial':
			parts.push('SERIAL');
			break;
		case 'bigserial':
			parts.push('BIGSERIAL');
			break;
		default:
			parts.push(column.type.toUpperCase());
	}

	if (column.notNull) parts.push('NOT NULL');
	if (column.unique) parts.push('UNIQUE');
	if (column.useDefault && column.defaultValue !== undefined && column.defaultValue !== '') {
		parts.push(`DEFAULT ${formatDefaultValue(column.type, column.defaultValue)}`);
	}
	if (column.primaryKey) parts.push('PRIMARY KEY');

	return parts.join(' ');
}

function formatDefaultValue(type: string, value: string): string {
	const trimmed = value.trim();
	if (trimmed.toUpperCase() === 'NULL') return 'NULL';

	const booleanTypes = ['boolean'];
	const numericTypes = ['integer', 'bigint', 'smallint', 'real', 'double precision', 'numeric'];
	const noQuoteTypes = ['serial', 'bigserial'];

	if (booleanTypes.includes(type)) {
		if (['true', 'false', '1', '0'].includes(trimmed.toLowerCase())) {
			return trimmed.toLowerCase() === 'true' || trimmed === '1' ? 'TRUE' : 'FALSE';
		}
	}

	if (numericTypes.includes(type) && /^-?\d+(\.\d+)?$/.test(trimmed)) {
		return trimmed;
	}

	if (noQuoteTypes.includes(type)) {
		return trimmed;
	}

	if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
		return trimmed;
	}

	return `'${trimmed.replace(/'/g, "''")}'`;
}

export function buildCreateTableSql(
	schema: string,
	tableName: string,
	columns: ColumnDefinition[],
	ifNotExists: boolean,
): string {
	if (columns.length === 0) {
		throw new Error('Добавьте хотя бы одно поле в таблицу');
	}

	const schemaId = quoteIdentifier(schema);
	const tableId = quoteIdentifier(tableName);
	const columnSql = columns.map(buildColumnSql).join(', ');
	const exists = ifNotExists ? 'IF NOT EXISTS ' : '';

	return `CREATE TABLE ${exists}${schemaId}.${tableId} (\n  ${columnSql}\n);`;
}

export function parseColumnsFromParameters(columnsData: IDataObject): ColumnDefinition[] {
	const collection = columnsData.column as IDataObject[] | undefined;
	if (!collection || collection.length === 0) {
		return [];
	}

	return collection.map((col) => ({
		name: col.name as string,
		type: col.type as string,
		varcharLength: col.varcharLength as number | undefined,
		numericPrecision: col.numericPrecision as number | undefined,
		numericScale: col.numericScale as number | undefined,
		primaryKey: col.primaryKey as boolean | undefined,
		notNull: col.notNull as boolean | undefined,
		unique: col.unique as boolean | undefined,
		defaultValue: col.defaultValue as string | undefined,
		useDefault: col.useDefault as boolean | undefined,
	}));
}
