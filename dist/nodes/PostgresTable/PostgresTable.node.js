"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostgresTable = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
const COLUMN_TYPE_OPTIONS = [
    { name: 'Целое число (INTEGER)', value: 'integer' },
    { name: 'Большое целое (BIGINT)', value: 'bigint' },
    { name: 'Малое целое (SMALLINT)', value: 'smallint' },
    { name: 'Автоинкремент (SERIAL)', value: 'serial' },
    { name: 'Автоинкремент больший (BIGSERIAL)', value: 'bigserial' },
    { name: 'Число с плавающей точкой (REAL)', value: 'real' },
    { name: 'Двойная точность (DOUBLE PRECISION)', value: 'double precision' },
    { name: 'Точное число (NUMERIC)', value: 'numeric' },
    { name: 'Строка (VARCHAR)', value: 'varchar' },
    { name: 'Текст (TEXT)', value: 'text' },
    { name: 'Логический (BOOLEAN)', value: 'boolean' },
    { name: 'Дата (DATE)', value: 'date' },
    { name: 'Время (TIME)', value: 'time' },
    { name: 'Дата и время (TIMESTAMP)', value: 'timestamp' },
    { name: 'Дата и время с TZ (TIMESTAMPTZ)', value: 'timestamptz' },
    { name: 'JSON', value: 'json' },
    { name: 'JSONB', value: 'jsonb' },
    { name: 'UUID', value: 'uuid' },
];
class PostgresTable {
    constructor() {
        this.description = {
            displayName: 'PostgreSQL — Таблицы',
            name: 'postgresTable',
            icon: 'file:postgres.svg',
            group: ['transform'],
            version: 1,
            subtitle: '={{ $parameter.operation === "createTable" ? "Создать: " + $parameter.tableName : $parameter.operation }}',
            description: 'Создание таблиц в PostgreSQL с удобным редактором полей',
            defaults: {
                name: 'PostgreSQL — Таблицы',
            },
            inputs: [n8n_workflow_1.NodeConnectionTypes.Main],
            outputs: [n8n_workflow_1.NodeConnectionTypes.Main],
            credentials: [
                {
                    name: 'postgres',
                    required: true,
                },
            ],
            properties: [
                {
                    displayName: 'Операция',
                    name: 'operation',
                    type: 'options',
                    noDataExpression: true,
                    options: [
                        {
                            name: 'Создать таблицу',
                            value: 'createTable',
                            action: 'Создать таблицу',
                            description: 'Создать новую таблицу с указанными полями',
                        },
                    ],
                    default: 'createTable',
                },
                {
                    displayName: 'Схема',
                    name: 'schema',
                    type: 'string',
                    default: 'public',
                    description: 'Схема PostgreSQL, в которой будет создана таблица',
                    placeholder: 'public',
                    displayOptions: {
                        show: {
                            operation: ['createTable'],
                        },
                    },
                },
                {
                    displayName: 'Название таблицы',
                    name: 'tableName',
                    type: 'string',
                    default: '',
                    required: true,
                    placeholder: 'my_table',
                    description: 'Имя новой таблицы (латиница, цифры, подчёркивание)',
                    displayOptions: {
                        show: {
                            operation: ['createTable'],
                        },
                    },
                },
                {
                    displayName: 'Создать только если не существует',
                    name: 'ifNotExists',
                    type: 'boolean',
                    default: true,
                    description: 'Добавить IF NOT EXISTS — таблица не будет пересоздана, если уже есть',
                    displayOptions: {
                        show: {
                            operation: ['createTable'],
                        },
                    },
                },
                {
                    displayName: 'Поля таблицы',
                    name: 'columns',
                    placeholder: 'Добавить поле',
                    type: 'fixedCollection',
                    typeOptions: {
                        multipleValues: true,
                        sortable: true,
                    },
                    default: {},
                    description: 'Список столбцов новой таблицы',
                    displayOptions: {
                        show: {
                            operation: ['createTable'],
                        },
                    },
                    options: [
                        {
                            name: 'column',
                            displayName: 'Поле',
                            values: [
                                {
                                    displayName: 'Название поля',
                                    name: 'name',
                                    type: 'string',
                                    default: '',
                                    required: true,
                                    placeholder: 'column_name',
                                    description: 'Имя столбца (латиница, цифры, подчёркивание)',
                                },
                                {
                                    displayName: 'Тип данных',
                                    name: 'type',
                                    type: 'options',
                                    options: COLUMN_TYPE_OPTIONS,
                                    default: 'integer',
                                    description: 'Тип данных PostgreSQL для этого столбца',
                                },
                                {
                                    displayName: 'Длина строки',
                                    name: 'varcharLength',
                                    type: 'number',
                                    default: 255,
                                    description: 'Максимальная длина для VARCHAR',
                                    displayOptions: {
                                        show: {
                                            type: ['varchar'],
                                        },
                                    },
                                },
                                {
                                    displayName: 'Точность (NUMERIC)',
                                    name: 'numericPrecision',
                                    type: 'number',
                                    default: 10,
                                    description: 'Общее количество цифр',
                                    displayOptions: {
                                        show: {
                                            type: ['numeric'],
                                        },
                                    },
                                },
                                {
                                    displayName: 'Разрядность (NUMERIC)',
                                    name: 'numericScale',
                                    type: 'number',
                                    default: 2,
                                    description: 'Количество цифр после запятой',
                                    displayOptions: {
                                        show: {
                                            type: ['numeric'],
                                        },
                                    },
                                },
                                {
                                    displayName: 'Первичный ключ',
                                    name: 'primaryKey',
                                    type: 'boolean',
                                    default: false,
                                    description: 'Сделать этот столбец первичным ключом',
                                },
                                {
                                    displayName: 'NOT NULL',
                                    name: 'notNull',
                                    type: 'boolean',
                                    default: false,
                                    description: 'Запретить NULL в этом столбце',
                                },
                                {
                                    displayName: 'Уникальное',
                                    name: 'unique',
                                    type: 'boolean',
                                    default: false,
                                    description: 'Уникальное значение в столбце',
                                },
                                {
                                    displayName: 'Значение по умолчанию',
                                    name: 'useDefault',
                                    type: 'boolean',
                                    default: false,
                                    description: 'Задать DEFAULT для столбца',
                                },
                                {
                                    displayName: 'DEFAULT',
                                    name: 'defaultValue',
                                    type: 'string',
                                    default: '',
                                    placeholder: 'например: 0, true, now()',
                                    description: 'Значение по умолчанию. Для строк — текст, для чисел — число, для функций — now(), gen_random_uuid()',
                                    displayOptions: {
                                        show: {
                                            useDefault: [true],
                                        },
                                    },
                                },
                            ],
                        },
                    ],
                },
                {
                    displayName: 'Показать SQL перед выполнением',
                    name: 'showSql',
                    type: 'boolean',
                    default: false,
                    description: 'Вывести сгенерированный SQL в выходные данные без выполнения',
                    displayOptions: {
                        show: {
                            operation: ['createTable'],
                        },
                    },
                },
            ],
        };
    }
    async execute() {
        const items = this.getInputData();
        const returnData = [];
        for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
            try {
                const operation = this.getNodeParameter('operation', itemIndex);
                if (operation === 'createTable') {
                    const schema = this.getNodeParameter('schema', itemIndex, 'public');
                    const tableName = this.getNodeParameter('tableName', itemIndex);
                    const ifNotExists = this.getNodeParameter('ifNotExists', itemIndex, true);
                    const columnsData = this.getNodeParameter('columns', itemIndex, {});
                    const showSql = this.getNodeParameter('showSql', itemIndex, false);
                    const columns = (0, GenericFunctions_1.parseColumnsFromParameters)(columnsData);
                    const sql = (0, GenericFunctions_1.buildCreateTableSql)(schema, tableName, columns, ifNotExists);
                    if (showSql) {
                        returnData.push({
                            json: {
                                success: true,
                                executed: false,
                                sql,
                                schema,
                                tableName,
                                columnsCount: columns.length,
                            },
                            pairedItem: { item: itemIndex },
                        });
                        continue;
                    }
                    const client = await (0, GenericFunctions_1.getPgClient)(this);
                    try {
                        await client.query(sql);
                    }
                    finally {
                        await client.end();
                    }
                    returnData.push({
                        json: {
                            success: true,
                            executed: true,
                            sql,
                            schema,
                            tableName,
                            columnsCount: columns.length,
                            message: `Таблица «${schema}.${tableName}» успешно создана`,
                        },
                        pairedItem: { item: itemIndex },
                    });
                }
            }
            catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: {
                            success: false,
                            error: error.message,
                        },
                        pairedItem: { item: itemIndex },
                    });
                    continue;
                }
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), error, { itemIndex });
            }
        }
        return [returnData];
    }
}
exports.PostgresTable = PostgresTable;
