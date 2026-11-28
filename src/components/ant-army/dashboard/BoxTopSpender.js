import React, { useEffect, useState } from 'react';
import { Button } from 'reactstrap'
import DataTable from 'react-data-table-component'
import { toFixed } from '../../../util/helpper';
import { Upload } from 'react-feather';
import { useNavigate } from 'react-router';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const customStyles = {
    headCells: {
        style: {
          justifyContent: "center",
          textAlign: "center",
        },
    },
};

export default function BoxTopSpender({ data }){
    const navigate = useNavigate();
    const [result, setResult] = useState([]);

    useEffect(() => {
        const list = (data?.stat_top_spender || []).filter((f, i) => i < 10);
        setResult(mappingData(list));
    }, [data])

    const onClickDetail = (id) => {
        // navigate(`${process.env.PUBLIC_URL}/customer/detail/${id}`);
    }

    function mappingData(data){
        const list = [];
    
        data.forEach((m, i) => {
            list.push({
                action: (
                    <div style={{ display: 'flex', gap: 2 }}>
                      <span onClick={() => onClickDetail(m.profileid)}>
                        <i
                          className="fa fa-eye"
                          style={{
                            width: 35,
                            fontSize: 16,
                            padding: 11,
                            color: "#000000",
                            cursor: 'pointer',
                          }}
                        ></i>
                      </span>
                    </div>
                ),
                no: i + 1,
                firstname: m?.customername || '',
                lastname: m?.lastname || '',
                phone: m?.phone || '',
                purchase: toFixed(m?.ordercount || 0),
                spending: toFixed(m?.totalspent || 0)
            });
        })
        
        return list;
    }

    const onClickExport = () => {
        const headers = ['No.', 'Name', 'Repeat purchase', 'Spending', 'Phone', 'Address City', 'Product'];
        const body = [];

        const list = data?.stat_top_spender;
        list.forEach((f, i) => {
            body.push([i+1, f?.customername || '', f?.ordercount || 0, f?.totalspent || 0, f?.phone || '', '', ''])
        })
        const worksheetData = [headers, ...body];

        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

        const date = new Date();
        const formatDate = date.toISOString().slice(0, 10).replace(/-/g, '');
        const fileName = `Top 10 Spender_${formatDate}.xlsx`;
        saveAs(blob, fileName);
    }

    return (<div>
        <div style={{ display: 'flex', marginBottom: '14px', justifyContent: 'space-between', alignItems: 'center' }}>
            <h5 style={{ fontWeight: 600 }}>Top 10 Spender</h5>
            <Button onClick={onClickExport} color="primary" outline className='btn-js1 text-center' style={{ maxWidth: 300, display: 'flex', alignItems: 'center' }}><Upload size={18} style={{ marginRight: '5px' }} /> Generate Report</Button>
        </div>

        <div className="table-responsive support-table" style={{ maxHeight: '250px' }}>
            <DataTable
                columns={columns}
                data={result}
                striped={true}
                center={true}
                pagination={false}
                customStyles={customStyles} 
                noDataComponent={
                    <div style={{ padding: '10px', fontSize: '16px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        ไม่มีข้อมูลแสดงในขณะนี้
                    </div>
                }
                persistTableHead
            />
        </div>
    </div>)
}

const columns = [
    {
        name: "No.",
        selector: (row) => row["no"],
        sortable: false,
        center: true,
        minWidth: "50px",
    },
    {
        name: "Name",
        selector: (row) => row["firstname"],
        sortable: false,
        center: false,
        minWidth: "200px",
    },
    // {
    //     name: "Surname",
    //     selector: (row) => row["lastname"],
    //     sortable: false,
    //     center: false,
    //     minWidth: "120px",
    // },
    {
        name: "Repeat purchase",
        selector: (row) => row["purchase"],
        sortable: false,
        center: true,
        minWidth: "160px",
    },
    {
        name: "Spending",
        selector: (row) => row["spending"],
        sortable: false,
        center: true,
        minWidth: "120px",
    },
     {
        name: "Phone",
        selector: (row) => row["phone"],
        sortable: false,
        center: true,
        minWidth: "120px",
    },
     {
        name: "Address City",
        selector: (row) => row["address"],
        sortable: false,
        center: true,
        minWidth: "150px",
    },
     {
        name: "Product",
        selector: (row) => row["product"],
        sortable: false,
        center: true,
        minWidth: "120px",
    },
    // {
    //     name: "",
    //     selector: (row) => row["action"],
    //     sortable: false,
    //     center: true,
    //     minWidth: "50px",
    // },
]