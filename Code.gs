const APP_NAME = 'Digital World QR Print';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function setup() {
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty('DW_SHEET_ID');
  if (!ssId) {
    const ss = SpreadsheetApp.create('Digital World QR Print Orders');
    ssId = ss.getId();
    props.setProperty('DW_SHEET_ID', ssId);
    const sh = ss.getSheets()[0];
    sh.setName('Orders');
    sh.appendRow(['Order ID','Created At','Customer Name','Mobile','Document','Print Type','Paper','Copies','Pages','Amount','Payment UTR','Payment Screenshot','Document File','Status']);
    sh.setFrozenRows(1);
  }
  let folderId = props.getProperty('DW_FOLDER_ID');
  if (!folderId) {
    const folder = DriveApp.createFolder('Digital World QR Print Uploads');
    folderId = folder.getId();
    props.setProperty('DW_FOLDER_ID', folderId);
  }
  if (!props.getProperty('DW_ADMIN_PASSWORD')) {
    props.setProperty('DW_ADMIN_PASSWORD', 'ChangeMe@123');
  }
  return 'Setup complete. Change the admin password before sharing the website.';
}

function setAdminPassword(newPassword) {
  if (!newPassword || String(newPassword).length < 8) throw new Error('Password must be at least 8 characters.');
  PropertiesService.getScriptProperties().setProperty('DW_ADMIN_PASSWORD', String(newPassword));
  return 'Admin password updated.';
}

function getPublicConfig() {
  return { shop: APP_NAME, paymentLabel: 'PhonePe' };
}

function submitOrder(p) {
  if (!p || !p.name || !p.mobile || !p.fileData || !p.fileName) throw new Error('Please fill customer details and choose a document.');
  if (!/^[0-9]{10}$/.test(String(p.mobile))) throw new Error('Enter a valid 10-digit mobile number.');
  const props = PropertiesService.getScriptProperties();
  const folderId = props.getProperty('DW_FOLDER_ID');
  const sheetId = props.getProperty('DW_SHEET_ID');
  if (!folderId || !sheetId) throw new Error('Admin setup is incomplete. Run setup() first.');
  const folder = DriveApp.getFolderById(folderId);
  const docBlob = dataUrlToBlob_(p.fileData, p.fileName);
  const docFile = folder.createFile(docBlob).setName('DOC_' + Date.now() + '_' + cleanName_(p.fileName));
  let paymentUrl = '';
  if (p.paymentData) {
    const payBlob = dataUrlToBlob_(p.paymentData, 'payment_' + Date.now() + '.jpg');
    paymentUrl = folder.createFile(payBlob).getUrl();
  }
  const orderId = 'DW' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMddHHmmss');
  const amount = Math.max(0, Number(p.amount) || 0);
  const sh = SpreadsheetApp.openById(sheetId).getSheetByName('Orders');
  sh.appendRow([orderId, new Date(), String(p.name), String(p.mobile), cleanName_(p.fileName), String(p.printType || 'B&W'), String(p.paper || 'A4'), Number(p.copies || 1), Number(p.pages || 1), amount, String(p.utr || ''), paymentUrl, docFile.getUrl(), 'Pending']);
  return { ok:true, orderId:orderId, amount:amount };
}

function adminLogin(password) {
  const saved = PropertiesService.getScriptProperties().getProperty('DW_ADMIN_PASSWORD');
  if (!saved || String(password) !== saved) return {ok:false, message:'Incorrect password.'};
  return {ok:true, token:Utilities.getUuid()};
}

// Simple password check is repeated on each admin request. The token is short-lived per page session.
function getOrders(password) {
  assertAdmin_(password);
  const sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DW_SHEET_ID')).getSheetByName('Orders');
  const values = sh.getDataRange().getDisplayValues();
  if (values.length < 2) return [];
  return values.slice(1).reverse().map(r => ({
    id:r[0], date:r[1], name:r[2], mobile:r[3], document:r[4],
    printType:r[5], paper:r[6], copies:r[7], pages:r[8], amount:r[9],
    utr:r[10], paymentUrl:r[11], documentUrl:r[12], status:r[13]
  }));
}

function updateOrderStatus(password, orderId, status) {
  assertAdmin_(password);
  const allowed = ['Pending','Payment Check','Printing','Completed','Rejected'];
  if (!allowed.includes(status)) throw new Error('Invalid status.');
  const sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DW_SHEET_ID')).getSheetByName('Orders');
  const rows = sh.getDataRange().getValues();
  for (let i=1; i<rows.length; i++) {
    if (String(rows[i][0]) === String(orderId)) {
      sh.getRange(i+1,14).setValue(status);
      return 'Status updated.';
    }
  }
  throw new Error('Order not found.');
}

function assertAdmin_(password) {
  const saved = PropertiesService.getScriptProperties().getProperty('DW_ADMIN_PASSWORD');
  if (!saved || String(password) !== saved) throw new Error('Admin login required.');
}
function dataUrlToBlob_(dataUrl, filename) {
  const parts = String(dataUrl).split(',');
  if (parts.length < 2) throw new Error('Invalid upload.');
  const mime = (parts[0].match(/data:([^;]+)/) || [,'application/octet-stream'])[1];
  const bytes = Utilities.base64Decode(parts[1]);
  if (bytes.length > 12 * 1024 * 1024) throw new Error('Each file must be 12 MB or smaller.');
  return Utilities.newBlob(bytes, mime, filename);
}
function cleanName_(s) { return String(s).replace(/[\\/:*?"<>|#%{}~&]/g, '_').slice(0,100); }
