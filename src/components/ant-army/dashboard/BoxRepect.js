import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts'
import { Button } from 'reactstrap';
import { Upload } from 'react-feather';
import { toFixed } from '../../../util/helpper';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function BoxRepeat({ data, height }){
    const labels = ['1st', '2nd', '3rd', '4th', '5th', '6th+'];
    const [result, setResult] = useState([]);
    const [series, setSeries] = useState([]);

    useEffect(() => {
        const list = (data?.stat_repeat_frequency || []);
        const result = [];
        labels.forEach((f) => {
            const find = list.find((m) => (m?.label || '').toLowerCase() === f.toLowerCase());
            result.push(find?.customers || 0);
        })

        const _series = [
            {
                name: 'จำนวนคน',
                data: result
            },
        ]

        setResult(result);
        setSeries(_series);
    }, [data])
    
    const total = result.reduce((a, b) => a + b, 0);

    const opt = {
        chart: {
            type: 'bar',
            height: height
        },
        plotOptions: {
            bar: {
              horizontal: false,
              endingShape: 'rounded',
              dataLabels: {
                position: 'top',
              }
            }
        },
        dataLabels: {
            enabled: true,
            offsetY: -20,
            formatter: function (val) {
              const percent = toFixed((val / total) * 100);
              return `${percent}%`;
            },
            style: {
              colors: ['#333']
            }
        },
        colors:['#419FF9'],
        stroke: {
            show: true,
            width: 2,
            colors: ['transparent']
        },
        xaxis: {
            categories: labels,
        },
        yaxis: {
            title: {
                text: 'จำนวน (คน)'
            },
        },
        fill: {
            opacity: 1
        },
        tooltip: {
            style: {
                fontFamily: 'Prompt, sans-serif  !important',
            },
            y: {
                formatter: function (val) {
                    return "" + toFixed(val) + ""
                }
            }
        }
    }

     const onClickExport = () => {
            const headers = ['No.', 'Time', 'People'];
            const body = [];
    
            const list = data?.stat_repeat_frequency;
            list.forEach((f, i) => {
                body.push([i+1, f?.label || '', f?.customers || 0])
            })
            const worksheetData = [headers, ...body];
    
            const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    
            const date = new Date();
            const formatDate = date.toISOString().slice(0, 10).replace(/-/g, '');
            const fileName = `Repeat purchase (Time)_${formatDate}.xlsx`;
            saveAs(blob, fileName);
        }

    return (<div>
        <div style={{ display: 'flex', marginBottom: '14px', justifyContent: 'space-between', alignItems: 'center' }}>
            <h5 style={{ fontWeight: 600 }}>Repeat purchase</h5>
            <Button onClick={onClickExport} color="primary" outline className='btn-js1 text-center' style={{ maxWidth: 300, display: 'flex', alignItems: 'center' }}><Upload size={18} style={{ marginRight: '5px' }} /> Generate Report</Button>
        </div>
        <div id="repeat-chart">
            {opt && series && (
                <Chart 
                    options={opt}
                    series={series}
                    type="bar"
                    height={height}
                />
            )}
        </div>
    </div>)
}