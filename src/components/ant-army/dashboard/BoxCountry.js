import React, { useEffect, useState } from 'react';
import { Row, Col, Button } from 'reactstrap'
import { toFixed } from '../../../util/helpper';
import { Upload } from 'react-feather';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function BoxCountry({ data }){
    const [result, setResult] = useState([]);

    useEffect(() => {
        const list = (data?.stat_top_province || []).sort((a, b) => b.customers - a.customers).filter((f, i) => i < 10);
        setResult(list);
    }, [data])

    const maxValue = Math.sqrt(result?.[0]?.customers || 1);

     const onClickExport = () => {
            const headers = ['No.', 'City', 'People', 'Percent'];
            const body = [];
    
            const list = result;
            list.forEach((f, i) => {
                body.push([i+1, f?.province || '', f?.customers || 0, f?.percent || 0])
            })
            const worksheetData = [headers, ...body];
    
            const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    
            const date = new Date();
            const formatDate = date.toISOString().slice(0, 10).replace(/-/g, '');
            const fileName = `Top 10 City_${formatDate}.xlsx`;
            saveAs(blob, fileName);
        }
    
    return (<div>
        <div style={{ display: 'flex', marginBottom: '14px', justifyContent: 'space-between', alignItems: 'center' }}>
            <h5 style={{ fontWeight: 600 }}>City : Top 10</h5>
            <Button onClick={onClickExport} color="primary" outline className='btn-js1 text-center' style={{ maxWidth: 300, display: 'flex', alignItems: 'center' }}><Upload size={18} style={{ marginRight: '5px' }} /> Generate Report</Button>
        </div>
        <div id="country-chart">
            {result.map((m, i) => {
                let radio = (Math.sqrt(m.customers) / maxValue) * 100;
                radio = Math.max(20, radio);

                return (
                    <Row className='mb-2 g-2'>
                        <Col xs="4">
                            <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                <p style={{ fontSize: 14, margin: 0, marginRight: '7px' }}>{m.province}</p>
                            </div>
                        </Col>
                        <Col>
                            <div style={{ width: `${radio}%` }}>
                                <p style={{ textAlign: 'right', margin: 0 }}>{toFixed(m.percent)}% {m.customers} คน</p>
                                <div style={{ width: '100%', height: '14px', background: '#419FF9' }} />
                            </div>
                        </Col>
                    </Row>
                )
            })}
        </div>
    </div>)
}
