"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPgClient = getPgClient;
exports.quoteIdentifier = quoteIdentifier;
exports.buildColumnSql = buildColumnSql;
exports.buildCreateTableSql = buildCreateTableSql;
exports.parseColumnsFromParameters = parseColumnsFromParameters;
const pg_1 = require("pg");
async function getPgClient(context) {
    const credentials = (await context.getCredentials('postgres'));
    const client = new pg_1.Client({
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
function quoteIdentifier(name) {
    const sanitized = name.trim().replace(/"/g, '');
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(sanitized)) {
        throw new Error(`Недопустимое имя «${name}». Используйте только латиницу, цифры и _`);
    }
    return `"${sanitized}"`;
}
function buildColumnSql(column) {
    const parts = [quoteIdentifier(column.name)];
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
    if (column.notNull)
        parts.push('NOT NULL');
    if (column.unique)
        parts.push('UNIQUE');
    if (column.useDefault && column.defaultValue !== undefined && column.defaultValue !== '') {
        parts.push(`DEFAULT ${formatDefaultValue(column.type, column.defaultValue)}`);
    }
    if (column.primaryKey)
        parts.push('PRIMARY KEY');
    return parts.join(' ');
}
function formatDefaultValue(type, value) {
    const trimmed = value.trim();
    if (trimmed.toUpperCase() === 'NULL')
        return 'NULL';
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
function buildCreateTableSql(schema, tableName, columns, ifNotExists) {
    if (columns.length === 0) {
        throw new Error('Добавьте хотя бы одно поле в таблицу');
    }
    const schemaId = quoteIdentifier(schema);
    const tableId = quoteIdentifier(tableName);
    const columnSql = columns.map(buildColumnSql).join(', ');
    const exists = ifNotExists ? 'IF NOT EXISTS ' : '';
    return `CREATE TABLE ${exists}${schemaId}.${tableId} (\n  ${columnSql}\n);`;
}
function parseColumnsFromParameters(columnsData) {
    const collection = columnsData.column;
    if (!collection || collection.length === 0) {
        return [];
    }
    return collection.map((col) => ({
        name: col.name,
        type: col.type,
        varcharLength: col.varcharLength,
        numericPrecision: col.numericPrecision,
        numericScale: col.numericScale,
        primaryKey: col.primaryKey,
        notNull: col.notNull,
        unique: col.unique,
        defaultValue: col.defaultValue,
        useDefault: col.useDefault,
    }));
}
