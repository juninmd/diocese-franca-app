import fs from 'fs';
import path from 'path';
import { crawlParishes } from '../src/utils/catalogBuilder';
import { fetchHtml } from '../src/utils/http';

jest.mock('../src/utils/http');

const html = fs.readFileSync(path.join(__dirname, 'fixtures', 'parish.html'), 'utf8');
const mockedFetch = fetchHtml as jest.MockedFunction<typeof fetchHtml>;
const silent = { log: jest.fn(), warn: jest.fn() };

describe('crawlParishes', () => {
  beforeEach(() => mockedFetch.mockReset());

  it('inclui as duas pontas do intervalo firstId..lastId', async () => {
    mockedFetch.mockResolvedValue(html);

    const parishes = await crawlParishes({ firstId: 2014, lastId: 2016, log: silent });

    expect(mockedFetch).toHaveBeenCalledTimes(3);
    expect(parishes.map((p) => p.sourceId).sort((a, b) => a - b)).toEqual([2014, 2015, 2016]);
  });

  it('devolve lista vazia quando o intervalo é vazio', async () => {
    const parishes = await crawlParishes({ firstId: 2014, lastId: 2013, log: silent });
    expect(parishes).toEqual([]);
    expect(mockedFetch).not.toHaveBeenCalled();
  });
});
