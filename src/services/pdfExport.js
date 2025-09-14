import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';


export async function exportTermlyReportPDF(reportData, fileName = 'termly_report.pdf') {
  const htmlContent = `
    <h1>Termly Attendance Report</h1>
    <p>Class: ${reportData.class_name}</p>
    <p>Term: ${reportData.term_period}</p>
    <table border="1" style="width:100%">
      <tr><th>Name</th><th>Gender</th><th>Presents</th><th>Absences</th><th>Rate</th><th>Status</th></tr>
      ${reportData.students.map(s => `
        <tr>
          <td>${s.student_name}</td>
          <td>${s.gender}</td>
          <td>${s.presents}</td>
          <td>${s.absences}</td>
          <td>${s.attendance_rate}</td>
          <td>${s.status}</td>
        </tr>
      `).join('')}
    </table>
  `;
  const { uri } = await Print.printToFileAsync({ html: htmlContent });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri);
  } else {
    Alert.alert('Sharing not available');
  }
}

export async function exportTermlyReportCSV(reportData, fileName = 'termly_report.csv') {
  const header = ['Name', 'Gender', 'Presents', 'Absences', 'Rate', 'Status'];
  const rows = reportData.students.map(s => [
    s.student_name,
    s.gender,
    s.presents,
    s.absences,
    s.attendance_rate,
    s.status
  ]);
  let csvContent = header.join(',') + '\n';
  csvContent += rows.map(r => r.join(',')).join('\n');
  const fileUri = FileSystem.documentDirectory + fileName;
  await FileSystem.writeAsStringAsync(fileUri, csvContent, { encoding: FileSystem.EncodingType.UTF8 });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri);
  } else {
    Alert.alert('Sharing not available');
  }
}