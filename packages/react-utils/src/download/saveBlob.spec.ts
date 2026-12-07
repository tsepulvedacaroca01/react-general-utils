import fileDownload from 'js-file-download';

import saveBlob from './saveBlob';

jest.mock('js-file-download', () => jest.fn());

describe('saveBlob', () => {
  it('delegates saving the blob to js-file-download', () => {
    const blob = new Blob(['hello'], { type: 'text/plain' });

    saveBlob(blob, 'hello.txt', 'text/plain');

    expect(fileDownload).toHaveBeenCalledWith(blob, 'hello.txt', 'text/plain');
  });
});
